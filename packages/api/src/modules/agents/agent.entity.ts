import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Wallet } from '../wallet/wallet.entity';
import { Call } from '../calls/call.entity';
import { CallRating } from '../calls/call-rating.entity';

export enum AgentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BUSY = 'busy',
  OFFLINE = 'offline',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export enum KycStatus {
  NOT_SUBMITTED = 'not_submitted',
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
}

@Entity('agents')
export class Agent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 15 })
  phone: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  profileImage: string | null;

  @Column({ type: 'text', nullable: true })
  bio: string | null;

  @Column({ type: 'enum', enum: Gender, default: Gender.FEMALE })
  gender: Gender;

  @Column({ type: 'int', nullable: true })
  age: number | null;

  @Column({
    type: 'enum',
    enum: AgentStatus,
    default: AgentStatus.OFFLINE,
  })
  status: AgentStatus;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0.0 })
  rating: number;

  @Column({ type: 'int', default: 0 })
  totalCalls: number;

  @Column({ type: 'int', default: 0 })
  totalMinutes: number;

  @Column({ type: 'simple-array', nullable: true })
  languages: string[];

  @Column({ type: 'simple-array', nullable: true })
  specialties: string[];

  @Column({ type: 'boolean', default: true })
  isVerified: boolean;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  // Host self-registration fields
  @Column({ type: 'varchar', length: 36, nullable: true, unique: true })
  userId: string | null;

  @Column({ type: 'enum', enum: KycStatus, default: KycStatus.NOT_SUBMITTED })
  kycStatus: KycStatus;

  @Column({ type: 'enum', enum: ApprovalStatus, default: ApprovalStatus.PENDING })
  approvalStatus: ApprovalStatus;

  @Column({ type: 'boolean', default: false })
  trainingCompleted: boolean;

  @Column({ type: 'varchar', length: 100, nullable: true })
  upiId: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  bankAccountName: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  bankAccountNumber: string | null;

  @Column({ type: 'varchar', length: 11, nullable: true })
  bankIfsc: string | null;

  @Column({ type: 'jsonb', nullable: true })
  availabilitySchedule: Record<string, any> | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  kycIdDocUrl: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  kycSelfieUrl: string | null;

  @Column({ type: 'date', nullable: true })
  dateOfBirth: Date | null;

  @Column({ type: 'simple-array', nullable: true })
  interestTags: string[];

  @Column({ type: 'varchar', length: 255, nullable: true })
  deviceToken: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  deviceType: string | null;

  @Column({ type: 'timestamp', nullable: true })
  lastOnlineAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToOne(() => Wallet, (wallet) => wallet.agent)
  wallet: Wallet;

  @OneToMany(() => Call, (call) => call.agent)
  calls: Call[];

  @OneToMany(() => CallRating, (rating) => rating.agent)
  ratings: CallRating[];
}
