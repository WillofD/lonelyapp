import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Repository } from 'typeorm';
import { Queue } from 'bull';
import { Call, CallStatus } from './call.entity';
import { CallRating } from './call-rating.entity';
import { WalletService } from '../wallet/wallet.service';
import { AgentsService } from '../agents/agents.service';
import { AgoraService } from '../agora/agora.service';
import { WebsocketGateway } from '../websocket/websocket.gateway';
import {
  BILLING_QUEUE,
  RECURRING_CHARGE_JOB,
  INTERVAL_MS,
} from './billing.processor';
import {
  InitiateCallDto,
  InitiateCallResponseDto,
  EndCallResponseDto,
  RateCallDto,
  RateCallResponseDto,
} from './dto';

@Injectable()
export class CallsService {
  private readonly logger = new Logger(CallsService.name);
  private readonly firstCallRate: number;
  private readonly regularCallRate: number;

  constructor(
    @InjectRepository(Call)
    private callRepository: Repository<Call>,
    @InjectRepository(CallRating)
    private ratingRepository: Repository<CallRating>,
    @InjectQueue(BILLING_QUEUE)
    private billingQueue: Queue,
    private configService: ConfigService,
    private walletService: WalletService,
    private agentsService: AgentsService,
    private agoraService: AgoraService,
    private wsGateway: WebsocketGateway,
  ) {
    this.firstCallRate = parseFloat(
      this.configService.get('FIRST_CALL_RATE') || '1.00',
    );
    this.regularCallRate = parseFloat(
      this.configService.get('REGULAR_CALL_RATE') || '10.00',
    );
  }

  /**
   * Initiate call - Check balance, deduct initial charge, generate Agora token
   */
  async initiateCall(
    userId: string,
    dto: InitiateCallDto,
  ): Promise<InitiateCallResponseDto> {
    const { agentId, callType } = dto;

    // Check if agent exists and is available
    const agent = await this.agentsService.findById(agentId);
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    if (agent.status !== 'active') {
      throw new BadRequestException('Agent is not available');
    }

    // Get user wallet
    const wallet = await this.walletService.findByUserId(userId);
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    // Check if first call
    const previousCalls = await this.callRepository.count({
      where: { userId },
    });
    const isFirstCall = previousCalls === 0;

    // Determine charge amount
    const chargeAmount = isFirstCall
      ? this.firstCallRate
      : this.regularCallRate;

    // Check balance
    const currentBalance = parseFloat(wallet.balance.toString());
    if (currentBalance < chargeAmount) {
      throw new BadRequestException(
        `Insufficient balance. Required: ₹${chargeAmount}, Available: ₹${currentBalance}`,
      );
    }

    // Generate channel name and Agora token
    const channelName = this.agoraService.generateChannelName(userId, agentId);
    const uid = Math.floor(Math.random() * 1000000);
    const agoraToken = this.agoraService.generateToken(channelName, uid);

    // Create call record first so we have its UUID for the wallet transaction
    const call = this.callRepository.create({
      userId,
      agentId,
      callType,
      agoraChannelName: channelName,
      agoraToken,
      status: CallStatus.INITIATED,
      isFirstCall,
      totalCharge: chargeAmount,
    });

    await this.callRepository.save(call);

    // Deduct initial charge using the real call UUID
    await this.walletService.deductCallCharge(userId, chargeAmount, call.id);

    // Notify host of incoming call via socket
    if (agent.userId) {
      this.wsGateway.sendCallIncoming(agent.userId, {
        callId: call.id,
        userId,
        userName: 'User',
        callType,
        channelName,
        token: agoraToken,
        agoraAppId: this.agoraService.getAppId(),
      });
    }

    // Schedule recurring billing every 5 minutes (skip for first call)
    if (!isFirstCall) {
      await this.billingQueue.add(
        RECURRING_CHARGE_JOB,
        { callId: call.id, userId },
        {
          repeat: { every: INTERVAL_MS },
          jobId: `billing-${call.id}`,
          delay: INTERVAL_MS, // start after first interval
        },
      );
    }

    this.logger.log(
      `Call initiated: ${call.id}, User: ${userId}, Agent: ${agentId}, First Call: ${isFirstCall}, Initial Charge: ₹${chargeAmount}`,
    );

    return {
      callId: call.id,
      channelName,
      token: agoraToken,
      agoraAppId: this.agoraService.getAppId(),
      chargedAmount: chargeAmount,
      isFirstCall,
      remainingBalance: currentBalance - chargeAmount,
    };
  }

  /**
   * End call - Calculate duration and final charges
   */
  async endCall(userId: string, callId: string): Promise<EndCallResponseDto> {
    const call = await this.callRepository.findOne({
      where: { id: callId, userId },
    });

    if (!call) {
      throw new NotFoundException('Call not found');
    }

    if (call.status === CallStatus.ENDED) {
      throw new BadRequestException('Call already ended');
    }

    // Calculate duration
    const startedAt = call.startedAt || call.createdAt;
    const endedAt = new Date();
    const durationSeconds = Math.floor(
      (endedAt.getTime() - startedAt.getTime()) / 1000,
    );

    // totalCharge already reflects upfront + all recurring billing cycles
    const totalCharge = parseFloat(call.totalCharge.toString());

    // Update call record
    call.status = CallStatus.ENDED;
    call.endedAt = endedAt;
    call.durationSeconds = durationSeconds;

    await this.callRepository.save(call);

    // Stop recurring billing job
    await this.billingQueue.removeRepeatable(RECURRING_CHARGE_JOB, {
      every: INTERVAL_MS,
      jobId: `billing-${callId}`,
    });

    // Get remaining balance
    const wallet = await this.walletService.findByUserId(userId);
    const remainingBalance = parseFloat(wallet.balance.toString());

    this.logger.log(
      `Call ended: ${callId}, Duration: ${durationSeconds}s, Charge: ₹${totalCharge}`,
    );

    return {
      success: true,
      message: 'Call ended successfully',
      duration: durationSeconds,
      totalCharge,
      remainingBalance,
    };
  }

  /**
   * Get call by ID
   */
  async getCallById(userId: string, callId: string): Promise<Call> {
    const call = await this.callRepository.findOne({
      where: { id: callId, userId },
      relations: ['agent'],
    });

    if (!call) {
      throw new NotFoundException('Call not found');
    }

    return call;
  }

  /**
   * Get user's call history
   */
  async getUserCallHistory(userId: string): Promise<Call[]> {
    return this.callRepository.find({
      where: { userId },
      relations: ['agent'],
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  /**
   * Rate a completed call (1-5 stars)
   */
  async rateCall(
    userId: string,
    callId: string,
    dto: RateCallDto,
  ): Promise<RateCallResponseDto> {
    const call = await this.callRepository.findOne({
      where: { id: callId, userId },
    });

    if (!call) {
      throw new NotFoundException('Call not found');
    }

    if (call.status !== CallStatus.ENDED) {
      throw new BadRequestException('Can only rate completed calls');
    }

    // Check for existing rating
    const existing = await this.ratingRepository.findOne({
      where: { callId },
    });
    if (existing) {
      throw new ConflictException('Call already rated');
    }

    // Save rating
    const callRating = this.ratingRepository.create({
      callId,
      userId,
      agentId: call.agentId,
      rating: dto.rating,
      review: dto.review,
      tags: dto.tags,
    });
    await this.ratingRepository.save(callRating);

    // Update agent's average rating
    const agentRatings = await this.ratingRepository
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .where('r.agentId = :agentId', { agentId: call.agentId })
      .getRawOne();

    const newAvg = parseFloat(agentRatings.avg) || dto.rating;
    await this.agentsService.updateRating(call.agentId, newAvg);

    this.logger.log(
      `Call ${callId} rated ${dto.rating}⭐ by user ${userId}. Agent new avg: ${newAvg.toFixed(2)}`,
    );

    return {
      success: true,
      message: 'Rating submitted successfully',
      ratingId: callRating.id,
      agentNewRating: parseFloat(newAvg.toFixed(2)),
    };
  }
}
