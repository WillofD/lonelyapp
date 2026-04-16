import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: '+919876543210' })
  phone: string;

  @ApiProperty({ example: 'Rahul Kumar', nullable: true })
  name: string | null;

  @ApiProperty({ example: 'rahul@example.com', nullable: true })
  email: string | null;

  @ApiProperty({ example: 'https://example.com/profile.jpg', nullable: true })
  profileImage: string | null;

  @ApiProperty({ example: 'en' })
  language: string;

  @ApiProperty({ example: true })
  isFirstCall: boolean;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z' })
  updatedAt: Date;
}
