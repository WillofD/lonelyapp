import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';
import { Payment, PaymentStatus } from './payment.entity';
import { WalletService } from '../wallet/wallet.service';
import {
  CreateOrderDto,
  CreateOrderResponseDto,
  VerifyPaymentDto,
  VerifyPaymentResponseDto,
} from './dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private razorpay: Razorpay;

  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    private configService: ConfigService,
    private walletService: WalletService,
  ) {
    // Initialize Razorpay - use require for CommonJS module
    const RazorpaySDK = require('razorpay');
    this.razorpay = new RazorpaySDK({
      key_id: this.configService.get('RAZORPAY_KEY_ID'),
      key_secret: this.configService.get('RAZORPAY_KEY_SECRET'),
    });
  }

  /**
   * Create Razorpay order
   */
  async createOrder(
    userId: string,
    dto: CreateOrderDto,
  ): Promise<CreateOrderResponseDto> {
    const { amount } = dto;

    // Create Razorpay order
    const razorpayOrder = await this.razorpay.orders.create({
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId,
      },
    });

    // Save payment record
    const payment = this.paymentRepository.create({
      userId,
      razorpayOrderId: razorpayOrder.id,
      amount,
      currency: 'INR',
      status: PaymentStatus.CREATED,
      description: `Add ₹${amount} to wallet`,
      metadata: {
        razorpayOrder,
      },
    });

    await this.paymentRepository.save(payment);

    this.logger.log(
      `Created Razorpay order ${razorpayOrder.id} for user ${userId}, amount: ₹${amount}`,
    );

    return {
      orderId: razorpayOrder.id,
      amount,
      currency: 'INR',
      key: this.configService.get('RAZORPAY_KEY_ID'),
    };
  }

  /**
   * Verify payment signature
   */
  async verifyPayment(
    userId: string,
    dto: VerifyPaymentDto,
  ): Promise<VerifyPaymentResponseDto> {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = dto;

    // Find payment record
    const payment = await this.paymentRepository.findOne({
      where: {
        razorpayOrderId,
        userId,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Verify signature
    const isValid = this.verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    );

    if (!isValid) {
      payment.status = PaymentStatus.FAILED;
      payment.failureReason = 'Invalid payment signature';
      await this.paymentRepository.save(payment);

      throw new BadRequestException('Payment verification failed');
    }

    // Fetch payment details from Razorpay
    const razorpayPayment = await this.razorpay.payments.fetch(
      razorpayPaymentId,
    );

    // Update payment record
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.status = PaymentStatus.CAPTURED;
    payment.method = razorpayPayment.method as any;
    payment.paidAt = new Date();
    payment.razorpayResponse = razorpayPayment;

    await this.paymentRepository.save(payment);

    // Add money to wallet
    const newBalance = await this.walletService.addMoney(
      userId,
      payment.amount,
      payment.id,
    );

    this.logger.log(
      `Payment verified and wallet updated for user ${userId}, amount: ₹${payment.amount}, new balance: ₹${newBalance}`,
    );

    return {
      success: true,
      message: 'Payment verified successfully',
      paymentId: payment.id,
      amount: payment.amount,
      newBalance,
    };
  }

  /**
   * Verify Razorpay signature
   */
  private verifyRazorpaySignature(
    orderId: string,
    paymentId: string,
    signature: string,
  ): boolean {
    const secret = this.configService.get('RAZORPAY_KEY_SECRET');
    const body = `${orderId}|${paymentId}`;

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');

    return expectedSignature === signature;
  }

  /**
   * Get payment by ID
   */
  async getPaymentById(userId: string, paymentId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: {
        id: paymentId,
        userId,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  /**
   * Get user's payment history
   */
  async getUserPayments(userId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Handle Razorpay webhook (server-side payment confirmation)
   */
  async handleWebhook(rawBody: string, signature: string): Promise<void> {
    const secret = this.configService.get('RAZORPAY_WEBHOOK_SECRET');
    if (secret) {
      const expected = crypto
        .createHmac('sha256', secret)
        .update(rawBody)
        .digest('hex');
      if (expected !== signature) {
        this.logger.warn('Razorpay webhook signature mismatch — ignored');
        return;
      }
    }

    let event: any;
    try {
      event = JSON.parse(rawBody);
    } catch {
      return;
    }

    if (event.event === 'payment.captured') {
      const payload = event.payload?.payment?.entity;
      const orderId = payload?.order_id;
      const paymentId = payload?.id;
      if (!orderId || !paymentId) return;

      const payment = await this.paymentRepository.findOne({
        where: { razorpayOrderId: orderId },
      });
      if (!payment || payment.status === PaymentStatus.CAPTURED) return;

      payment.razorpayPaymentId = paymentId;
      payment.status = PaymentStatus.CAPTURED;
      payment.paidAt = new Date();
      payment.razorpayResponse = payload;
      await this.paymentRepository.save(payment);

      await this.walletService.addMoney(payment.userId, payment.amount, payment.id);
      this.logger.log(`Webhook: credited ₹${payment.amount} to user ${payment.userId}`);
    }
  }
}
