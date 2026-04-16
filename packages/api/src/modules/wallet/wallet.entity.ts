import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Agent } from '../agents/agent.entity';
import { WalletTransaction } from './wallet-transaction.entity';

export enum WalletType {
  USER = 'user',
  AGENT = 'agent',
}

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: WalletType })
  type: WalletType;

  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @Column({ type: 'uuid', nullable: true })
  agentId: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  balance: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  totalDeposits: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  totalWithdrawals: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  totalSpent: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  totalEarned: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToOne(() => User, (user) => user.wallet)
  @JoinColumn({ name: 'userId' })
  user: User;

  @OneToOne(() => Agent, (agent) => agent.wallet)
  @JoinColumn({ name: 'agentId' })
  agent: Agent;

  @OneToMany(() => WalletTransaction, (transaction) => transaction.wallet)
  transactions: WalletTransaction[];
}
