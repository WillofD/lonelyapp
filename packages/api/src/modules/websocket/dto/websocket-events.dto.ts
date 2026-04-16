import { IsString, IsEnum, IsOptional, IsNumber, IsUUID } from 'class-validator';
import { AgentStatus } from '../../agents/agent.entity';
import { CallStatus } from '../../calls/call.entity';

// Agent Status Change Event
export class AgentStatusEventDto {
  @IsUUID()
  agentId: string;

  @IsEnum(AgentStatus)
  status: AgentStatus;

  @IsOptional()
  @IsString()
  message?: string;
}

// Call Events
export class CallInitiatedEventDto {
  @IsUUID()
  callId: string;

  @IsUUID()
  userId: string;

  @IsUUID()
  agentId: string;

  @IsString()
  callType: string; // 'audio' | 'video'

  @IsString()
  channelName: string;

  @IsString()
  token: string;
}

export class CallStatusEventDto {
  @IsUUID()
  callId: string;

  @IsEnum(CallStatus)
  status: CallStatus;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class CallAcceptedEventDto {
  @IsUUID()
  callId: string;

  @IsUUID()
  agentId: string;

  @IsString()
  channelName: string;

  @IsString()
  agentToken: string;
}

export class CallRejectedEventDto {
  @IsUUID()
  callId: string;

  @IsUUID()
  agentId: string;

  @IsString()
  reason: string;
}

export class CallEndedEventDto {
  @IsUUID()
  callId: string;

  @IsNumber()
  durationSeconds: number;

  @IsNumber()
  totalCharge: number;

  @IsString()
  endReason: string;
}

// Low Balance Warning
export class LowBalanceWarningEventDto {
  @IsNumber()
  currentBalance: number;

  @IsNumber()
  requiredAmount: number;

  @IsNumber()
  remainingTimeSeconds: number;

  @IsString()
  message: string;
}

// Typing Indicator
export class TypingEventDto {
  @IsUUID()
  callId: string;

  @IsString()
  userId: string;

  @IsString()
  isTyping: string; // 'true' | 'false'
}

// Generic Notification
export class NotificationEventDto {
  @IsString()
  type: string;

  @IsString()
  title: string;

  @IsString()
  message: string;

  @IsOptional()
  data?: any;
}
