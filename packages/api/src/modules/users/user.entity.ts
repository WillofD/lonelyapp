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
import { Notification } from '../notifications/notification.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 15 })
  phone: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  name: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  profileImage: string | null;

  @Column({ type: 'varchar', length: 10, default: 'en' })
  language: string;

  @Column({ type: 'varchar', length: 10, default: 'user' })
  role: 'user' | 'host';

  @Column({ type: 'varchar', length: 36, nullable: true })
  agentId: string | null;

  @Column({ type: 'boolean', default: true })
  isFirstCall: boolean;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  deviceToken: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  deviceType: string | null;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToOne(() => Wallet, (wallet) => wallet.user)
  wallet: Wallet;

  @OneToMany(() => Call, (call) => call.user)
  calls: Call[];

  @OneToMany(() => CallRating, (rating) => rating.user)
  ratings: CallRating[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];
}
