import { Process, Processor, OnQueueActive, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from 'bull';
import { Call, CallStatus } from './call.entity';
import { WalletService } from '../wallet/wallet.service';

export const BILLING_QUEUE = 'billing';
export const RECURRING_CHARGE_JOB = 'recurring-charge';
export const INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

@Processor(BILLING_QUEUE)
export class BillingProcessor {
  private readonly logger = new Logger(BillingProcessor.name);
  private readonly chargePerInterval = 10.0; // ₹10 every 5 minutes

  constructor(
    @InjectRepository(Call)
    private callRepository: Repository<Call>,
    private walletService: WalletService,
  ) {}

  @OnQueueActive()
  onActive(job: Job) {
    this.logger.log(`Processing billing job ${job.id} for call ${job.data.callId}`);
  }

  @OnQueueFailed()
  onFailed(job: Job, error: Error) {
    this.logger.error(`Billing job ${job.id} failed: ${error.message}`);
  }

  @Process(RECURRING_CHARGE_JOB)
  async handleRecurringCharge(job: Job<{ callId: string; userId: string }>) {
    const { callId, userId } = job.data;

    const call = await this.callRepository.findOne({ where: { id: callId } });

    if (!call || call.status !== CallStatus.CONNECTED) {
      this.logger.log(`Skipping billing - call ${callId} is not active`);
      return;
    }

    const wallet = await this.walletService.findByUserId(userId);
    if (!wallet) {
      this.logger.warn(`Wallet not found for user ${userId}`);
      return;
    }

    const currentBalance = parseFloat(wallet.balance.toString());

    if (currentBalance < this.chargePerInterval) {
      // Insufficient balance - mark call for disconnection
      call.status = CallStatus.ENDED;
      call.endedAt = new Date();
      call.endReason = 'insufficient_balance';

      const startedAt = call.startedAt || call.createdAt;
      call.durationSeconds = Math.floor(
        (call.endedAt.getTime() - startedAt.getTime()) / 1000,
      );

      await this.callRepository.save(call);

      this.logger.warn(
        `Call ${callId} ended due to insufficient balance (₹${currentBalance})`,
      );
      return;
    }

    // Deduct charge from wallet
    await this.walletService.deductCallCharge(
      userId,
      this.chargePerInterval,
      callId,
    );

    // Update total charge on call
    call.totalCharge =
      parseFloat(call.totalCharge.toString()) + this.chargePerInterval;
    await this.callRepository.save(call);

    this.logger.log(
      `Charged ₹${this.chargePerInterval} for call ${callId}. Total: ₹${call.totalCharge}`,
    );
  }
}
