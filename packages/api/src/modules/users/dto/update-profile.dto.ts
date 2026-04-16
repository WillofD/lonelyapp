import { IsOptional, IsString, IsEmail, Length, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({
    description: 'User full name',
    example: 'Rahul Kumar',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(2, 100, { message: 'Name must be between 2 and 100 characters' })
  name?: string;

  @ApiProperty({
    description: 'User email address',
    example: 'rahul@example.com',
    required: false,
  })
  @IsOptional()
  @IsEmail({}, { message: 'Invalid email format' })
  email?: string;

  @ApiProperty({
    description: 'Preferred language code (ISO 639-1)',
    example: 'en',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z]{2}$/, {
    message: 'Language must be a 2-letter ISO code (e.g., en, hi, ta)',
  })
  language?: string;

  @ApiProperty({
    description: 'Device FCM token for push notifications',
    example: 'fcm_token_xyz123',
    required: false,
  })
  @IsOptional()
  @IsString()
  deviceToken?: string;

  @ApiProperty({
    description: 'Device type (android/ios)',
    example: 'android',
    required: false,
  })
  @IsOptional()
  @IsString()
  deviceType?: string;
}
