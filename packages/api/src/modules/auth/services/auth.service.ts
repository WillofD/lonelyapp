import {
  Injectable,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/user.entity';
import { Wallet } from '../../wallet/wallet.entity';
import { WalletType } from '../../wallet/wallet.entity';
import { OtpService } from './otp.service';
import {
  SendOtpDto,
  SendOtpResponseDto,
  VerifyOtpDto,
  VerifyOtpResponseDto,
  RefreshTokenDto,
  RefreshTokenResponseDto,
} from '../dto';

export interface JwtPayload {
  sub: string; // user id
  phone: string;
  type: 'access' | 'refresh';
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly otpService: OtpService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
  ) {}

  /**
   * Send OTP to phone number
   */
  async sendOTP(dto: SendOtpDto): Promise<SendOtpResponseDto> {
    const result = await this.otpService.sendOTP(dto.phone);

    return {
      success: true,
      message: 'OTP sent successfully',
      expiresIn: result.expiresIn,
      otp: result.otp, // Only in development
    };
  }

  /**
   * Verify OTP and login/register user
   */
  async verifyOTP(dto: VerifyOtpDto): Promise<VerifyOtpResponseDto> {
    // Verify OTP
    await this.otpService.verifyOTP(dto.phone, dto.otp);

    // Find or create user
    let user = await this.userRepository.findOne({
      where: { phone: dto.phone },
    });

    if (!user) {
      // New user - register
      user = await this.registerUser(dto.phone);
      this.logger.log(`New user registered: ${dto.phone}`);
    } else {
      // Existing user - update last login
      user.lastLoginAt = new Date();
      await this.userRepository.save(user);
      this.logger.log(`User logged in: ${dto.phone}`);
    }

    // Generate JWT tokens
    const tokens = await this.generateTokens(user);

    return {
      success: true,
      message: user.name ? 'Login successful' : 'Registration successful',
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        email: user.email,
        language: user.language,
        isFirstCall: user.isFirstCall,
      },
      tokens,
    };
  }

  /**
   * Register new user
   */
  private async registerUser(phone: string): Promise<User> {
    // Create user
    const user = this.userRepository.create({
      phone,
      language: 'en',
      isFirstCall: true,
      isActive: true,
    });
    const savedUser = await this.userRepository.save(user);

    // Create wallet for user
    const wallet = this.walletRepository.create({
      type: WalletType.USER,
      userId: savedUser.id,
      balance: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalSpent: 0,
      totalEarned: 0,
      isActive: true,
    });
    await this.walletRepository.save(wallet);

    this.logger.log(`Created wallet for user: ${savedUser.id}`);

    return savedUser;
  }

  /**
   * Generate access and refresh tokens
   */
  private async generateTokens(user: User): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }> {
    const accessPayload: JwtPayload = {
      sub: user.id,
      phone: user.phone,
      type: 'access',
    };

    const refreshPayload: JwtPayload = {
      sub: user.id,
      phone: user.phone,
      type: 'refresh',
    };

    const accessTokenExpiration = this.configService.get(
      'JWT_ACCESS_EXPIRATION',
      '15m',
    );
    const refreshTokenExpiration = this.configService.get(
      'JWT_REFRESH_EXPIRATION',
      '30d',
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.configService.get('JWT_ACCESS_SECRET'),
        expiresIn: accessTokenExpiration,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: refreshTokenExpiration,
      }),
    ]);

    // Parse expiration time (convert '15m' to seconds)
    const expiresIn = this.parseExpirationToSeconds(accessTokenExpiration);

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  /**
   * Parse expiration string to seconds
   */
  private parseExpirationToSeconds(expiration: string): number {
    const match = expiration.match(/^(\d+)([smhd])$/);
    if (!match) return 900; // Default 15 minutes

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const multipliers = {
      s: 1,
      m: 60,
      h: 3600,
      d: 86400,
    };

    return value * (multipliers[unit] || 60);
  }

  /**
   * Refresh access token
   */
  async refreshToken(dto: RefreshTokenDto): Promise<RefreshTokenResponseDto> {
    try {
      // Verify refresh token
      const payload = await this.jwtService.verifyAsync<JwtPayload>(
        dto.refreshToken,
        {
          secret: this.configService.get('JWT_REFRESH_SECRET'),
        },
      );

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid token type');
      }

      // Find user
      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      // Generate new access token
      const accessPayload: JwtPayload = {
        sub: user.id,
        phone: user.phone,
        type: 'access',
      };

      const accessTokenExpiration = this.configService.get(
        'JWT_ACCESS_EXPIRATION',
        '15m',
      );

      const accessToken = await this.jwtService.signAsync(accessPayload, {
        secret: this.configService.get('JWT_ACCESS_SECRET'),
        expiresIn: accessTokenExpiration,
      });

      const expiresIn = this.parseExpirationToSeconds(accessTokenExpiration);

      return {
        success: true,
        tokens: {
          accessToken,
          expiresIn,
        },
      };
    } catch (error) {
      this.logger.error('Token refresh failed:', error.message);
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  /**
   * Validate user from JWT payload (used by JWT strategy)
   */
  async validateUser(payload: JwtPayload): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return user;
  }
}
