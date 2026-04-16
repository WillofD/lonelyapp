import { ApiProperty } from '@nestjs/swagger';
import { TransactionType, TransactionStatus } from '../wallet-transaction.entity';

export class TransactionResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ enum: TransactionType, example: TransactionType.DEPOSIT })
  type: TransactionType;

  @ApiProperty({ example: 500.0, description: 'Transaction amount in ₹' })
  amount: number;

  @ApiProperty({ example: 1000.0, description: 'Balance before transaction' })
  balanceBefore: number;

  @ApiProperty({ example: 1500.0, description: 'Balance after transaction' })
  balanceAfter: number;

  @ApiProperty({ enum: TransactionStatus, example: TransactionStatus.COMPLETED })
  status: TransactionStatus;

  @ApiProperty({
    example: 'Added ₹500 to wallet via Razorpay',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    example: '456e7890-e89b-12d3-a456-426614174001',
    nullable: true,
  })
  callId: string | null;

  @ApiProperty({
    example: '789e0123-e89b-12d3-a456-426614174002',
    nullable: true,
  })
  paymentId: string | null;

  @ApiProperty({
    example: { razorpay_payment_id: 'pay_xyz123' },
    nullable: true,
  })
  metadata: Record<string, any> | null;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z' })
  createdAt: Date;

  static fromEntity(transaction: any): TransactionResponseDto {
    return {
      id: transaction.id,
      type: transaction.type,
      amount: parseFloat(transaction.amount) || 0,
      balanceBefore: parseFloat(transaction.balanceBefore) || 0,
      balanceAfter: parseFloat(transaction.balanceAfter) || 0,
      status: transaction.status,
      description: transaction.description,
      callId: transaction.callId,
      paymentId: transaction.paymentId,
      metadata: transaction.metadata,
      createdAt: transaction.createdAt,
    };
  }
}

export class TransactionListResponseDto {
  @ApiProperty({ type: [TransactionResponseDto] })
  transactions: TransactionResponseDto[];

  @ApiProperty({ example: 25 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;
}
