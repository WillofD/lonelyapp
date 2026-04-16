import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Agent } from '../agents/agent.entity';
import { Call } from './call.entity';

@Entity('call_ratings')
export class CallRating {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  callId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid' })
  agentId: string;

  @Column({ type: 'int', nullable: false })
  rating: number; // 1-5 stars

  @Column({ type: 'text', nullable: true })
  review: string | null;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[] | null; // e.g., ['friendly', 'helpful', 'good-listener']

  @CreateDateColumn()
  createdAt: Date;

  // Relationships
  @OneToOne(() => Call, (call) => call.rating)
  @JoinColumn({ name: 'callId' })
  call: Call;

  @ManyToOne(() => User, (user) => user.ratings)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Agent, (agent) => agent.ratings)
  @JoinColumn({ name: 'agentId' })
  agent: Agent;
}
