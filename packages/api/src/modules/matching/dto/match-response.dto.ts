import { ApiProperty } from '@nestjs/swagger';

export class MatchResponseDto {
  @ApiProperty({ description: 'Matched agent ID' })
  agentId: string;

  @ApiProperty({ description: 'Agent name' })
  name: string;

  @ApiProperty({ description: 'Agent profile image URL', nullable: true })
  profileImage: string | null;

  @ApiProperty({ description: 'Agent bio' })
  bio: string;

  @ApiProperty({ description: 'Agent gender' })
  gender: string;

  @ApiProperty({ description: 'Agent age' })
  age: number;

  @ApiProperty({ description: 'Agent rating' })
  rating: number;

  @ApiProperty({ description: 'Languages spoken' })
  languages: string[];

  @ApiProperty({ description: 'Agent specialties' })
  specialties: string[];

  @ApiProperty({ description: 'Total calls completed' })
  totalCalls: number;

  @ApiProperty({ description: 'Is first call for user' })
  isFirstCall: boolean;

  @ApiProperty({ description: 'Charge amount for this call' })
  chargeAmount: number;

  @ApiProperty({ description: 'Match reason/algorithm used' })
  matchReason: string;
}
