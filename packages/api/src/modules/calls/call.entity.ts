import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Agent } from '../agents/agent.entity';
import { CallRating } from './call-rating.entity';

export enum CallStatus {
  INITIATED = 'initiated',
  RINGING = 'ringing',
  CONNECTED = 'connected',
  ENDED = 'ended',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
  BUSY = 'busy',
  NO_ANSWER = 'no_answer',
}

export enum CallType {
  AUDIO = 'audio',
  VIDEO = 'video',
}

@Entity('calls')
export class Call {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid' })
  agentId: string;

  @Column({ type: 'enum', enum: CallType, default: CallType.VIDEO })
  callType: CallType;

  @Column({
    type: 'enum',
    enum: CallStatus,
    default: CallStatus.INITIATED,
  })
  status: CallStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  agoraChannelName: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  agoraToken: string | null;

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  endedAt: Date | null;

  @Column({ type: 'int', default: 0 })
  durationSeconds: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  chargePerInterval: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  totalCharge: number;

  @Column({ type: 'boolean', default: false })
  isFirstCall: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  endReason: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @ManyToOne(() => User, (user) => user.calls)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Agent, (agent) => agent.calls)
  @JoinColumn({ name: 'agentId' })
  agent: Agent;

  @OneToOne(() => CallRating, (rating) => rating.call)
  rating: CallRating;
}
