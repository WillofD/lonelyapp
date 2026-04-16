import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsEnum } from 'class-validator';

export enum CallType {
  VIDEO = 'video',
  AUDIO = 'audio',
}

export class InitiateCallDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  agentId: string;

  @ApiProperty({ enum: CallType, example: CallType.VIDEO })
  @IsEnum(CallType)
  callType: CallType;
}

export class InitiateCallResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  callId: string;

  @ApiProperty({ example: 'call_user123_agent456_1776370000000' })
  channelName: string;

  @ApiProperty({ example: 'agora_token_here' })
  token: string;

  @ApiProperty({ example: 'abc123xyz' })
  agoraAppId: string;

  @ApiProperty({ example: 1 })
  chargedAmount: number;

  @ApiProperty({ example: true })
  isFirstCall: boolean;

  @ApiProperty({ example: 499 })
  remainingBalance: number;
}
