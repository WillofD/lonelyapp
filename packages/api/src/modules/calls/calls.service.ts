import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Call, CallStatus } from './call.entity';
import { WalletService } from '../wallet/wallet.service';
import { AgentsService } from '../agents/agents.service';
import { AgoraService } from '../agora/agora.service';
import {
  InitiateCallDto,
  InitiateCallResponseDto,
  EndCallResponseDto,
} from './dto';

@Injectable()
export class CallsService {
  private readonly logger = new Logger(CallsService.name);
  private readonly firstCallRate: number;
  private readonly regularCallRate: number;

  constructor(
    @InjectRepository(Call)
    private callRepository: Repository<Call>,
    private configService: ConfigService,
    private walletService: WalletService,
    private agentsService: AgentsService,
    private agoraService: AgoraService,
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

    // Create call record
    const call = this.callRepository.create({
      userId,
      agentId,
      callType,
      agoraChannelName: channelName,
      agoraToken,
      status: CallStatus.INITIATED,
      isFirstCall,
      totalCharge: 0, // Will be updated when call ends
    });

    await this.callRepository.save(call);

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

    // Calculate charge (simplified - charged upfront)
    const totalCharge = call.isFirstCall
      ? this.firstCallRate
      : this.regularCallRate;

    // Update call record
    call.status = CallStatus.ENDED;
    call.endedAt = endedAt;
    call.durationSeconds = durationSeconds;
    call.totalCharge = totalCharge;

    await this.callRepository.save(call);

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
}
