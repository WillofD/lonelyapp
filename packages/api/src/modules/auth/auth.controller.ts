import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './services/auth.service';
import {
  SendOtpDto,
  SendOtpResponseDto,
  VerifyOtpDto,
  VerifyOtpResponseDto,
  RefreshTokenDto,
  RefreshTokenResponseDto,
} from './dto';
import { Public } from './decorators';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send OTP to phone number',
    description:
      'Sends a 6-digit OTP to the provided phone number via SMS. Rate limited to 3 requests per 10 minutes.',
  })
  @ApiResponse({
    status: 200,
    description: 'OTP sent successfully',
    type: SendOtpResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid phone number or rate limit exceeded',
  })
  async sendOTP(@Body() dto: SendOtpDto): Promise<SendOtpResponseDto> {
    return await this.authService.sendOTP(dto);
  }

  @Public()
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify OTP and login/register',
    description:
      'Verifies the OTP code. If phone number is new, creates a new user account with wallet. Returns JWT tokens for authentication.',
  })
  @ApiResponse({
    status: 200,
    description: 'OTP verified, user logged in/registered',
    type: VerifyOtpResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid or expired OTP',
  })
  async verifyOTP(@Body() dto: VerifyOtpDto): Promise<VerifyOtpResponseDto> {
    return await this.authService.verifyOTP(dto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Generates a new access token using a valid refresh token. Use this when the access token expires.',
  })
  @ApiResponse({
    status: 200,
    description: 'New access token generated',
    type: RefreshTokenResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid or expired refresh token',
  })
  async refreshToken(
    @Body() dto: RefreshTokenDto,
  ): Promise<RefreshTokenResponseDto> {
    return await this.authService.refreshToken(dto);
  }
}
