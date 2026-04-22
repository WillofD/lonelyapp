import {
  Injectable,
  NotFoundException,
  Logger,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agent, AgentStatus, Gender, KycStatus, ApprovalStatus } from './agent.entity';
import { ListAgentsDto, AgentResponseDto, AgentListResponseDto } from './dto';

@Injectable()
export class AgentsService {
  private readonly logger = new Logger(AgentsService.name);

  constructor(
    @InjectRepository(Agent)
    private agentRepository: Repository<Agent>,
  ) {}

  /**
   * Get paginated list of agents with filters
   */
  async listAgents(dto: ListAgentsDto): Promise<AgentListResponseDto> {
    const {
      page = 1,
      limit = 10,
      status,
      gender,
      language,
      minRating,
      specialty,
      sortBy = 'rating',
      sortOrder = 'DESC',
    } = dto;

    // Build query
    const query = this.agentRepository
      .createQueryBuilder('agent')
      .where('agent.isActive = :isActive', { isActive: true });

    // Apply filters
    if (status) {
      query.andWhere('agent.status = :status', { status });
    }

    if (gender) {
      query.andWhere('agent.gender = :gender', { gender });
    }

    if (language) {
      // TypeORM simple-array stores as comma-separated string
      query.andWhere('agent.languages LIKE :language', {
        language: `%${language}%`,
      });
    }

    if (minRating !== undefined) {
      query.andWhere('agent.rating >= :minRating', { minRating });
    }

    if (specialty) {
      query.andWhere('agent.specialties LIKE :specialty', {
        specialty: `%${specialty}%`,
      });
    }

    // Apply sorting
    const allowedSortFields = ['rating', 'totalCalls', 'createdAt'];
    if (!allowedSortFields.includes(sortBy)) {
      throw new BadRequestException(
        `Invalid sortBy field. Allowed: ${allowedSortFields.join(', ')}`,
      );
    }

    query.orderBy(`agent.${sortBy}`, sortOrder);

    // Add secondary sort by rating if sorting by something else
    if (sortBy !== 'rating') {
      query.addOrderBy('agent.rating', 'DESC');
    }

    // Get total count
    const total = await query.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    // Execute query
    const agents = await query.getMany();

    this.logger.log(
      `Listed ${agents.length} agents (page ${page}, total: ${total})`,
    );

    return {
      agents: agents.map((agent) => AgentResponseDto.fromEntity(agent)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get agent by ID
   */
  async getAgentById(id: string): Promise<AgentResponseDto> {
    const agent = await this.agentRepository.findOne({
      where: { id, isActive: true },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    this.logger.log(`Retrieved agent: ${agent.name} (${id})`);

    return AgentResponseDto.fromEntity(agent);
  }

  /**
   * Get available agents (ACTIVE status only)
   */
  async getAvailableAgents(dto: ListAgentsDto): Promise<AgentListResponseDto> {
    return this.listAgents({
      ...dto,
      status: AgentStatus.ACTIVE, // Force ACTIVE status
    });
  }

  /**
   * Check if agent exists and is active
   */
  async findById(id: string): Promise<Agent | null> {
    return this.agentRepository.findOne({
      where: { id },
    });
  }

  /**
   * Update agent's average rating
   */
  async updateRating(agentId: string, newRating: number): Promise<void> {
    await this.agentRepository.update(
      { id: agentId },
      { rating: parseFloat(newRating.toFixed(2)) },
    );
  }

  // ─── Host Self-Management ───────────────────────────────────────────────────

  async registerHost(userId: string, phone: string, dto: {
    name: string;
    gender: Gender;
    languages: string[];
    bio?: string;
    dateOfBirth?: string;
    interestTags?: string[];
  }): Promise<Agent> {
    const existing = await this.agentRepository.findOne({ where: { userId } });
    if (existing) throw new ConflictException('Host profile already exists');

    const agent = this.agentRepository.create({
      userId,
      phone,
      name: dto.name,
      gender: dto.gender,
      languages: dto.languages,
      bio: dto.bio ?? null,
      dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
      interestTags: dto.interestTags ?? [],
      status: AgentStatus.OFFLINE,
      kycStatus: KycStatus.NOT_SUBMITTED,
      approvalStatus: ApprovalStatus.PENDING,
      trainingCompleted: false,
      isVerified: false,
      isActive: false,
    });
    return this.agentRepository.save(agent);
  }

  async getMyProfile(userId: string): Promise<Agent> {
    const agent = await this.agentRepository.findOne({ where: { userId } });
    if (!agent) throw new NotFoundException('Host profile not found');
    return agent;
  }

  async updateMyProfile(userId: string, dto: Partial<{
    name: string;
    bio: string;
    languages: string[];
    interestTags: string[];
    upiId: string;
    bankAccountName: string;
    bankAccountNumber: string;
    bankIfsc: string;
    availabilitySchedule: Record<string, string[]>;
  }>): Promise<Agent> {
    const agent = await this.getMyProfile(userId);
    Object.assign(agent, dto);
    return this.agentRepository.save(agent);
  }

  async submitKyc(userId: string, dto: {
    kycIdDocUrl: string;
    kycSelfieUrl: string;
    dateOfBirth: string;
    upiId?: string;
  }): Promise<Agent> {
    const agent = await this.getMyProfile(userId);
    agent.kycIdDocUrl = dto.kycIdDocUrl;
    agent.kycSelfieUrl = dto.kycSelfieUrl;
    const parsedDob = dto.dateOfBirth ? new Date(dto.dateOfBirth) : null;
    agent.dateOfBirth = parsedDob && !isNaN(parsedDob.getTime()) ? parsedDob : null;
    if (dto.upiId) agent.upiId = dto.upiId;
    agent.kycStatus = KycStatus.PENDING;
    return this.agentRepository.save(agent);
  }

  async completeTraining(userId: string): Promise<Agent> {
    const agent = await this.getMyProfile(userId);
    agent.trainingCompleted = true;
    return this.agentRepository.save(agent);
  }

  async setOnlineStatus(userId: string, online: boolean): Promise<Agent> {
    const agent = await this.getMyProfile(userId);
    if (agent.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new BadRequestException('Account not yet approved');
    }
    agent.status = online ? AgentStatus.ACTIVE : AgentStatus.OFFLINE;
    if (online) agent.lastOnlineAt = new Date();
    return this.agentRepository.save(agent);
  }

  async getHostEarnings(userId: string): Promise<{
    totalEarned: number;
    availableBalance: number;
    pendingBalance: number;
    totalCalls: number;
    totalMinutes: number;
  }> {
    const agent = await this.agentRepository.findOne({
      where: { userId },
      relations: ['wallet'],
    });
    if (!agent) throw new NotFoundException('Host profile not found');
    return {
      totalEarned: agent.wallet?.totalDeposits ?? 0,
      availableBalance: agent.wallet?.balance ?? 0,
      pendingBalance: 0,
      totalCalls: agent.totalCalls,
      totalMinutes: agent.totalMinutes,
    };
  }
}
