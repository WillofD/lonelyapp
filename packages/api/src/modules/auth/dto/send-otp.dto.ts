import { IsNotEmpty, IsPhoneNumber, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({
    description: 'User phone number with country code',
    example: '+919876543210',
  })
  @IsNotEmpty({ message: 'Phone number is required' })
  @Matches(/^\+[1-9]\d{1,14}$/, {
    message: 'Phone number must be in international format (e.g., +919876543210)',
  })
  phone: string;
}

export class SendOtpResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'OTP sent successfully' })
  message: string;

  @ApiProperty({ example: 600, description: 'OTP expiry time in seconds' })
  expiresIn: number;

  @ApiProperty({
    example: '123456',
    description: 'OTP code (only in development mode)',
    required: false,
  })
  otp?: string;
}
