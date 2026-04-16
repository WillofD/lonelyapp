import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RedisService } from '../../common/services/redis.service';
import { Agent, AgentStatus } from '../agents/agent.entity';

@Injectable()
export class PresenceService {
  private readonly logger = new Logger(PresenceService.name);
  private readonly PRESENCE_PREFIX = 'agent:presence:';
  private readonly HEARTBEAT_TIMEOUT = 60; // 60 seconds

  constructor(
    @InjectRepository(Agent)
    private agentRepository: Repository<Agent>,
    private redisService: RedisService,
  ) {}

  /**
   * Mark agent as online
   */
  async setAgentOnline(agentId: string): Promise<void> {
    const key = this.getPresenceKey(agentId);

    // Set in Redis with expiration
    await this.redisService.set(key, 'online', this.HEARTBEAT_TIMEOUT);

    // Update agent status in database
    await this.agentRepository.update(
      { id: agentId },
      {
        status: AgentStatus.ACTIVE,
        lastOnlineAt: new Date(),
      },
    );

    this.logger.log(`Agent ${agentId} is now ONLINE`);
  }

  /**
   * Mark agent as offline
   */
  async setAgentOffline(agentId: string): Promise<void> {
    const key = this.getPresenceKey(agentId);

    // Remove from Redis
    await this.redisService.del(key);

    // Update agent status in database
    await this.agentRepository.update(
      { id: agentId },
      {
        status: AgentStatus.OFFLINE,
        lastOnlineAt: new Date(),
      },
    );

    this.logger.log(`Agent ${agentId} is now OFFLINE`);
  }

  /**
   * Update agent heartbeat (called every 30 seconds by agent app)
   */
  async heartbeat(agentId: string): Promise<void> {
    const key = this.getPresenceKey(agentId);

    // Check if agent exists in Redis
    const exists = await this.redisService.exists(key);

    if (exists) {
      // Extend TTL
      await this.redisService.expire(key, this.HEARTBEAT_TIMEOUT);
    } else {
      // Agent was offline, mark as online
      await this.setAgentOnline(agentId);
    }
  }

  /**
   * Check if agent is online
   */
  async isAgentOnline(agentId: string): Promise<boolean> {
    const key = this.getPresenceKey(agentId);
    const exists = await this.redisService.exists(key);
    return exists > 0;
  }

  /**
   * Get all online agents
   */
  async getOnlineAgents(): Promise<string[]> {
    const pattern = `${this.PRESENCE_PREFIX}*`;
    const keys = await this.redisService.keys(pattern);

    // Extract agent IDs from keys
    return keys.map((key) => key.replace(this.PRESENCE_PREFIX, ''));
  }

  /**
   * Mark agent as busy (in call)
   */
  async setAgentBusy(agentId: string): Promise<void> {
    await this.agentRepository.update(
      { id: agentId },
      { status: AgentStatus.BUSY },
    );

    this.logger.log(`Agent ${agentId} is now BUSY`);
  }

  /**
   * Mark agent as active (available for calls)
   */
  async setAgentActive(agentId: string): Promise<void> {
    const isOnline = await this.isAgentOnline(agentId);

    if (isOnline) {
      await this.agentRepository.update(
        { id: agentId },
        { status: AgentStatus.ACTIVE },
      );
      this.logger.log(`Agent ${agentId} is now ACTIVE`);
    }
  }

  /**
   * Get presence key for Redis
   */
  private getPresenceKey(agentId: string): string {
    return `${this.PRESENCE_PREFIX}${agentId}`;
  }

  /**
   * Cleanup expired agents (runs periodically)
   */
  async cleanupExpiredAgents(): Promise<void> {
    const agents = await this.agentRepository.find({
      where: { status: AgentStatus.ACTIVE },
    });

    for (const agent of agents) {
      const isOnline = await this.isAgentOnline(agent.id);
      if (!isOnline) {
        await this.setAgentOffline(agent.id);
      }
    }

    this.logger.log('Cleaned up expired agents');
  }
}
