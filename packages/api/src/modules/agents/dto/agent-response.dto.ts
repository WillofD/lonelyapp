import { ApiProperty } from '@nestjs/swagger';
import { AgentStatus, Gender } from '../agent.entity';

export class AgentResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'Priya Sharma' })
  name: string;

  @ApiProperty({ example: 'https://example.com/image.jpg', nullable: true })
  profileImage: string | null;

  @ApiProperty({
    example: 'Experienced listener and mental health supporter',
    nullable: true,
  })
  bio: string | null;

  @ApiProperty({ enum: Gender, example: Gender.FEMALE })
  gender: Gender;

  @ApiProperty({ example: 28, nullable: true })
  age: number | null;

  @ApiProperty({ enum: AgentStatus, example: AgentStatus.ACTIVE })
  status: AgentStatus;

  @ApiProperty({ example: 4.5 })
  rating: number;

  @ApiProperty({ example: 150 })
  totalCalls: number;

  @ApiProperty({ example: 3000 })
  totalMinutes: number;

  @ApiProperty({ example: ['en', 'hi'], type: [String] })
  languages: string[];

  @ApiProperty({
    example: ['mental-health', 'relationships'],
    type: [String],
    nullable: true,
  })
  specialties: string[] | null;

  @ApiProperty({ example: true })
  isVerified: boolean;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-04-17T10:30:00.000Z', nullable: true })
  lastOnlineAt: Date | null;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z' })
  createdAt: Date;

  static fromEntity(agent: any): AgentResponseDto {
    return {
      id: agent.id,
      name: agent.name,
      profileImage: agent.profileImage,
      bio: agent.bio,
      gender: agent.gender,
      age: agent.age,
      status: agent.status,
      rating: parseFloat(agent.rating) || 0,
      totalCalls: agent.totalCalls,
      totalMinutes: agent.totalMinutes,
      languages: agent.languages || [],
      specialties: agent.specialties || null,
      isVerified: agent.isVerified,
      isActive: agent.isActive,
      lastOnlineAt: agent.lastOnlineAt,
      createdAt: agent.createdAt,
    };
  }
}

export class AgentListResponseDto {
  @ApiProperty({ type: [AgentResponseDto] })
  agents: AgentResponseDto[];

  @ApiProperty({ example: 10 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 1 })
  totalPages: number;
}
