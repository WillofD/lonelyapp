import {
  Injectable,
  BadRequestException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../../common/services/redis.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OTPVerification, OTPStatus } from '../otp-verification.entity';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);
  private readonly otpLength: number;
  private readonly otpExpiration: number; // in seconds
  private readonly maxAttempts: number;
  private readonly smsProvider: string;

  constructor(
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
    @InjectRepository(OTPVerification)
    private readonly otpRepository: Repository<OTPVerification>,
  ) {
    this.otpLength = parseInt(
      this.configService.get('OTP_LENGTH', '6'),
      10,
    );
    this.otpExpiration = parseInt(
      this.configService.get('OTP_EXPIRATION_MINUTES', '10'),
      10,
    ) * 60; // Convert to seconds
    this.maxAttempts = parseInt(
      this.configService.get('OTP_MAX_ATTEMPTS', '3'),
      10,
    );
    this.smsProvider = this.configService.get('SMS_PROVIDER', 'mock');
  }

  /**
   * Generate a random OTP
   */
  private generateOTP(): string {
    const digits = '0123456789';
    let otp = '';
    for (let i = 0; i < this.otpLength; i++) {
      otp += digits[Math.floor(Math.random() * 10)];
    }
    return otp;
  }

  /**
   * Check rate limiting for OTP requests
   */
  private async checkRateLimit(phone: string): Promise<void> {
    const rateLimitKey = `ratelimit:otp:${phone}`;
    const rateLimitTTL = parseInt(
      this.configService.get('OTP_RATE_LIMIT_TTL', '600'),
      10,
    );
    const rateLimitMax = parseInt(
      this.configService.get('OTP_RATE_LIMIT_MAX', '3'),
      10,
    );

    const count = await this.redisService.get(rateLimitKey);
    const currentCount = count ? parseInt(count, 10) : 0;

    if (currentCount >= rateLimitMax) {
      const ttl = await this.redisService.ttl(rateLimitKey);
      throw new BadRequestException(
        `Too many OTP requests. Please try again in ${Math.ceil(ttl / 60)} minutes.`,
      );
    }

    // Increment counter
    if (currentCount === 0) {
      await this.redisService.set(
        rateLimitKey,
        '1',
        rateLimitTTL,
      );
    } else {
      await this.redisService.getClient().incr(rateLimitKey);
    }
  }

  /**
   * Send OTP via SMS
   */
  private async sendSMS(phone: string, otp: string): Promise<boolean> {
    try {
      if (this.smsProvider === 'mock') {
        // Mock mode - just log the OTP
        this.logger.log(`[MOCK SMS] OTP for ${phone}: ${otp}`);
        return true;
      }

      if (this.smsProvider === 'msg91') {
        // TODO: Implement MSG91 integration
        this.logger.log(`[MSG91] Sending OTP ${otp} to ${phone}`);
        // const msg91AuthKey = this.configService.get('MSG91_AUTH_KEY');
        // await axios.post('https://api.msg91.com/api/v5/otp', { ... });
        return true;
      }

      if (this.smsProvider === 'twilio') {
        // TODO: Implement Twilio integration
        this.logger.log(`[TWILIO] Sending OTP ${otp} to ${phone}`);
        // const twilioClient = twilio(accountSid, authToken);
        // await twilioClient.messages.create({ ... });
        return true;
      }

      throw new Error(`Unknown SMS provider: ${this.smsProvider}`);
    } catch (error) {
      this.logger.error(`Failed to send OTP via ${this.smsProvider}:`, error);
      throw new BadRequestException('Failed to send OTP. Please try again.');
    }
  }

  /**
   * Generate and send OTP to phone number
   */
  async sendOTP(phone: string): Promise<{ otp?: string; expiresIn: number }> {
    // Check rate limiting
    await this.checkRateLimit(phone);

    // Generate OTP
    const otp = this.generateOTP();

    // Store OTP in Redis
    const redisKey = `otp:${phone}`;
    await this.redisService.set(redisKey, otp, this.otpExpiration);

    // Store OTP in database for audit trail
    const expiresAt = new Date(Date.now() + this.otpExpiration * 1000);
    const otpRecord = this.otpRepository.create({
      phone,
      otp,
      status: OTPStatus.PENDING,
      attemptCount: 0,
      expiresAt,
      purpose: 'login',
    });
    await this.otpRepository.save(otpRecord);

    // Send OTP via SMS
    await this.sendSMS(phone, otp);

    this.logger.log(`OTP sent to ${phone}, expires in ${this.otpExpiration}s`);

    // Return OTP in development mode for testing
    const isDevelopment = this.configService.get('NODE_ENV') === 'development';
    return {
      otp: isDevelopment ? otp : undefined,
      expiresIn: this.otpExpiration,
    };
  }

  /**
   * Verify OTP for phone number
   */
  async verifyOTP(phone: string, otp: string): Promise<boolean> {
    const redisKey = `otp:${phone}`;

    // Get OTP from Redis
    const storedOTP = await this.redisService.get(redisKey);

    if (!storedOTP) {
      throw new UnauthorizedException(
        'OTP has expired or not found. Please request a new OTP.',
      );
    }

    // Verify OTP
    if (storedOTP !== otp) {
      // Increment attempt count
      const otpRecord = await this.otpRepository.findOne({
        where: { phone, otp: storedOTP, status: OTPStatus.PENDING },
        order: { createdAt: 'DESC' },
      });

      if (otpRecord) {
        otpRecord.attemptCount += 1;
        if (otpRecord.attemptCount >= this.maxAttempts) {
          otpRecord.status = OTPStatus.FAILED;
          // Delete from Redis to prevent further attempts
          await this.redisService.del(redisKey);
        }
        await this.otpRepository.save(otpRecord);
      }

      throw new UnauthorizedException('Invalid OTP. Please try again.');
    }

    // OTP is valid - mark as verified
    const otpRecord = await this.otpRepository.findOne({
      where: { phone, otp, status: OTPStatus.PENDING },
      order: { createdAt: 'DESC' },
    });

    if (otpRecord) {
      otpRecord.status = OTPStatus.VERIFIED;
      otpRecord.verifiedAt = new Date();
      await this.otpRepository.save(otpRecord);
    }

    // Delete OTP from Redis
    await this.redisService.del(redisKey);

    this.logger.log(`OTP verified successfully for ${phone}`);
    return true;
  }

  /**
   * Clear OTP for phone number (cleanup)
   */
  async clearOTP(phone: string): Promise<void> {
    const redisKey = `otp:${phone}`;
    await this.redisService.del(redisKey);
  }
}
