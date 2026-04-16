import { ApiProperty } from '@nestjs/swagger';
import { WalletType } from '../wallet.entity';

export class WalletResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ enum: WalletType, example: WalletType.USER })
  type: WalletType;

  @ApiProperty({ example: 1500.50, description: 'Current wallet balance in ₹' })
  balance: number;

  @ApiProperty({
    example: 2000.0,
    description: 'Total amount deposited (lifetime)',
  })
  totalDeposits: number;

  @ApiProperty({
    example: 0.0,
    description: 'Total amount withdrawn (lifetime)',
  })
  totalWithdrawals: number;

  @ApiProperty({
    example: 500.0,
    description: 'Total amount spent on calls (user wallet)',
  })
  totalSpent: number;

  @ApiProperty({
    example: 0.0,
    description: 'Total amount earned from calls (agent wallet)',
  })
  totalEarned: number;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z' })
  updatedAt: Date;

  static fromEntity(wallet: any): WalletResponseDto {
    return {
      id: wallet.id,
      type: wallet.type,
      balance: parseFloat(wallet.balance) || 0,
      totalDeposits: parseFloat(wallet.totalDeposits) || 0,
      totalWithdrawals: parseFloat(wallet.totalWithdrawals) || 0,
      totalSpent: parseFloat(wallet.totalSpent) || 0,
      totalEarned: parseFloat(wallet.totalEarned) || 0,
      isActive: wallet.isActive,
      createdAt: wallet.createdAt,
      updatedAt: wallet.updatedAt,
    };
  }
}
