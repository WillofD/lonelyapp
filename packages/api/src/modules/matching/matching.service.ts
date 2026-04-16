import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agent, AgentStatus } from '../agents/agent.entity';
import { Call } from '../calls/call.entity';
import { FindMatchDto } from './dto/find-match.dto';
import { MatchResponseDto } from './dto/match-response.dto';
import { RedisService } from '../../common/services/redis.service';

@Injectable()
export class MatchingService {
  private readonly logger = new Logger(MatchingService.name);
  private readonly MATCH_CACHE_KEY = 'matching:last_assigned';
  private readonly FIRST_CALL_RATE = 1.0;
  private readonly REGULAR_CALL_RATE = 10.0;

  constructor(
    @InjectRepository(Agent)
    private agentRepository: Repository<Agent>,
    @InjectRepository(Call)
    private callRepository: Repository<Call>,
    private redisService: RedisService,
  ) {}

  /**
   * Find and match a user with an available agent
   * Uses round-robin load balancing with preference filters
   */
  async findMatch(
    userId: string,
    dto: FindMatchDto,
  ): Promise<MatchResponseDto> {
    this.logger.log(
      `Finding match for user ${userId} with preferences: ${JSON.stringify(dto)}`,
    );

    // Check if this is user's first call
    const isFirstCall = await this.isFirstCall(userId);

    // Get available agents based on preferences
    const availableAgents = await this.getAvailableAgents(dto);

    if (availableAgents.length === 0) {
      throw new NotFoundException(
        'No agents available at the moment. Please try again later.',
      );
    }

    // Select agent using round-robin algorithm
    const selectedAgent = await this.selectAgentRoundRobin(availableAgents);

    // Build response
    const matchResponse: MatchResponseDto = {
      agentId: selectedAgent.id,
      name: selectedAgent.name,
      profileImage: selectedAgent.profileImage,
      bio: selectedAgent.bio,
      gender: selectedAgent.gender,
      age: selectedAgent.age,
      rating: parseFloat(selectedAgent.rating.toString()),
      languages: selectedAgent.languages || [],
      specialties: selectedAgent.specialties || [],
      totalCalls: selectedAgent.totalCalls,
      isFirstCall,
      chargeAmount: isFirstCall ? this.FIRST_CALL_RATE : this.REGULAR_CALL_RATE,
      matchReason: this.buildMatchReason(dto, selectedAgent),
    };

    this.logger.log(
      `Matched user ${userId} with agent ${selectedAgent.id} (${selectedAgent.name})`,
    );

    return matchResponse;
  }

  /**
   * Get available agents based on preferences
   */
  private async getAvailableAgents(dto: FindMatchDto): Promise<Agent[]> {
    const query = this.agentRepository
      .createQueryBuilder('agent')
      .where('agent.isActive = :isActive', { isActive: true })
      .andWhere('agent.status = :status', { status: AgentStatus.ACTIVE });

    // Filter by gender preference
    if (dto.gender && dto.gender !== 'any') {
      query.andWhere('agent.gender = :gender', { gender: dto.gender });
    }

    // Filter by language preference
    if (dto.language) {
      query.andWhere('agent.languages LIKE :language', {
        language: `%${dto.language}%`,
      });
    }

    // Filter by specialties (at least one match)
    if (dto.specialties && dto.specialties.length > 0) {
      const specialtyConditions = dto.specialties.map(
        (_, index) => `agent.specialties LIKE :specialty${index}`,
      );
      query.andWhere(`(${specialtyConditions.join(' OR ')})`, {
        ...dto.specialties.reduce(
          (acc, specialty, index) => ({
            ...acc,
            [`specialty${index}`]: `%${specialty}%`,
          }),
          {},
        ),
      });
    }

    // Order by rating descending (prefer higher rated agents)
    query.orderBy('agent.rating', 'DESC');

    const agents = await query.getMany();

    this.logger.log(
      `Found ${agents.length} available agents matching preferences`,
    );

    return agents;
  }

  /**
   * Select agent using round-robin load balancing
   * Ensures fair distribution of calls across agents
   */
  private async selectAgentRoundRobin(agents: Agent[]): Promise<Agent> {
    if (agents.length === 1) {
      return agents[0];
    }

    try {
      // Get the last assigned agent ID from Redis
      const lastAssignedId = await this.redisService.get(
        this.MATCH_CACHE_KEY,
      );

      if (!lastAssignedId) {
        // No previous assignment, return first agent
        const selected = agents[0];
        await this.redisService.set(this.MATCH_CACHE_KEY, selected.id, 3600);
        return selected;
      }

      // Find the last assigned agent in current list
      const lastIndex = agents.findIndex((a) => a.id === lastAssignedId);

      let nextIndex: number;
      if (lastIndex === -1 || lastIndex === agents.length - 1) {
        // Last agent not in list or at end, start from beginning
        nextIndex = 0;
      } else {
        // Get next agent
        nextIndex = lastIndex + 1;
      }

      const selected = agents[nextIndex];
      await this.redisService.set(this.MATCH_CACHE_KEY, selected.id, 3600);

      this.logger.log(
        `Round-robin selection: ${nextIndex + 1}/${agents.length} - ${selected.name}`,
      );

      return selected;
    } catch (error) {
      this.logger.error('Error in round-robin selection:', error);
      // Fallback: return first agent
      return agents[0];
    }
  }

  /**
   * Check if this is user's first call
   */
  private async isFirstCall(userId: string): Promise<boolean> {
    const callCount = await this.callRepository.count({
      where: { userId },
    });
    return callCount === 0;
  }

  /**
   * Build match reason message
   */
  private buildMatchReason(dto: FindMatchDto, agent: Agent): string {
    const reasons: string[] = [];

    if (dto.language && agent.languages?.includes(dto.language)) {
      reasons.push(`speaks ${dto.language}`);
    }

    if (dto.gender && dto.gender !== 'any') {
      reasons.push(`${dto.gender} agent`);
    }

    if (dto.specialties && dto.specialties.length > 0) {
      const matchedSpecialties = dto.specialties.filter((s) =>
        agent.specialties?.includes(s),
      );
      if (matchedSpecialties.length > 0) {
        reasons.push(`specializes in ${matchedSpecialties.join(', ')}`);
      }
    }

    if (agent.rating >= 4.5) {
      reasons.push(`highly rated (${agent.rating}⭐)`);
    }

    if (reasons.length === 0) {
      return 'Available agent matched based on your preferences';
    }

    return `Matched: ${reasons.join(', ')}`;
  }

  /**
   * Get matching statistics (for admin/debugging)
   */
  async getMatchingStats(): Promise<any> {
    const totalAgents = await this.agentRepository.count({
      where: { isActive: true },
    });

    const activeAgents = await this.agentRepository.count({
      where: { isActive: true, status: AgentStatus.ACTIVE },
    });

    const busyAgents = await this.agentRepository.count({
      where: { isActive: true, status: AgentStatus.BUSY },
    });

    const offlineAgents = await this.agentRepository.count({
      where: { isActive: true, status: AgentStatus.OFFLINE },
    });

    return {
      totalAgents,
      activeAgents,
      busyAgents,
      offlineAgents,
      availabilityRate:
        totalAgents > 0
          ? ((activeAgents / totalAgents) * 100).toFixed(2) + '%'
          : '0%',
    };
  }
}
