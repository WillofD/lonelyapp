import {
  Injectable,
  NotFoundException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Wallet, WalletType } from './wallet.entity';
import {
  WalletTransaction,
  TransactionStatus,
  TransactionType,
} from './wallet-transaction.entity';
import {
  WalletResponseDto,
  TransactionResponseDto,
  TransactionListResponseDto,
  ListTransactionsDto,
} from './dto';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(WalletTransaction)
    private transactionRepository: Repository<WalletTransaction>,
  ) {}

  /**
   * Get user's wallet by user ID
   */
  async getUserWallet(userId: string): Promise<WalletResponseDto> {
    const wallet = await this.walletRepository.findOne({
      where: {
        userId,
        type: WalletType.USER,
        isActive: true,
      },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found for this user');
    }

    this.logger.log(`Retrieved wallet for user: ${userId}`);

    return WalletResponseDto.fromEntity(wallet);
  }

  /**
   * Get wallet transaction history
   */
  async getTransactions(
    userId: string,
    dto: ListTransactionsDto,
  ): Promise<TransactionListResponseDto> {
    // First get the user's wallet
    const wallet = await this.walletRepository.findOne({
      where: {
        userId,
        type: WalletType.USER,
        isActive: true,
      },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found for this user');
    }

    const {
      page = 1,
      limit = 10,
      type,
      status,
      fromDate,
      toDate,
      sortOrder = 'DESC',
    } = dto;

    // Build query
    const query = this.transactionRepository
      .createQueryBuilder('transaction')
      .where('transaction.walletId = :walletId', { walletId: wallet.id });

    // Apply filters
    if (type) {
      query.andWhere('transaction.type = :type', { type });
    }

    if (status) {
      query.andWhere('transaction.status = :status', { status });
    }

    // Date range filter
    if (fromDate && toDate) {
      query.andWhere('transaction.createdAt BETWEEN :fromDate AND :toDate', {
        fromDate: new Date(fromDate),
        toDate: new Date(toDate),
      });
    } else if (fromDate) {
      query.andWhere('transaction.createdAt >= :fromDate', {
        fromDate: new Date(fromDate),
      });
    } else if (toDate) {
      query.andWhere('transaction.createdAt <= :toDate', {
        toDate: new Date(toDate),
      });
    }

    // Sort by createdAt (most recent first by default)
    query.orderBy('transaction.createdAt', sortOrder);

    // Get total count
    const total = await query.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    // Execute query
    const transactions = await query.getMany();

    this.logger.log(
      `Listed ${transactions.length} transactions for user ${userId} (page ${page}, total: ${total})`,
    );

    return {
      transactions: transactions.map((t) => TransactionResponseDto.fromEntity(t)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get wallet by ID (internal use)
   */
  async findById(id: string): Promise<Wallet | null> {
    return this.walletRepository.findOne({
      where: { id },
    });
  }

  /**
   * Get wallet by user ID (internal use)
   */
  async findByUserId(userId: string): Promise<Wallet | null> {
    return this.walletRepository.findOne({
      where: {
        userId,
        type: WalletType.USER,
      },
    });
  }

  /**
   * Add money to user's wallet (after successful payment)
   */
  async addMoney(
    userId: string,
    amount: number,
    paymentId: string | null,
  ): Promise<number> {
    const wallet = await this.walletRepository.findOne({
      where: {
        userId,
        type: WalletType.USER,
        isActive: true,
      },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found for this user');
    }

    const balanceBefore = parseFloat(wallet.balance.toString());
    const balanceAfter = balanceBefore + amount;

    // Create deposit transaction
    const transaction = this.transactionRepository.create({
      walletId: wallet.id,
      type: TransactionType.DEPOSIT,
      amount,
      balanceBefore,
      balanceAfter,
      status: TransactionStatus.COMPLETED,
      description: `Added ₹${amount} to wallet${paymentId ? ' via Razorpay' : ' (dev/test)'}`,
      paymentId: paymentId ?? undefined,
      metadata: paymentId ? { source: 'razorpay', paymentId } : { source: 'dev' },
    });

    await this.transactionRepository.save(transaction);

    // Update wallet balance
    wallet.balance = balanceAfter;
    wallet.totalDeposits = parseFloat(wallet.totalDeposits.toString()) + amount;
    await this.walletRepository.save(wallet);

    this.logger.log(
      `Added ₹${amount} to wallet for user ${userId}. New balance: ₹${balanceAfter}`,
    );

    return balanceAfter;
  }

  /**
   * Deduct recurring call charge from wallet
   */
  async deductCallCharge(
    userId: string,
    amount: number,
    callId: string,
  ): Promise<number> {
    const wallet = await this.walletRepository.findOne({
      where: { userId, type: WalletType.USER, isActive: true },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const balanceBefore = parseFloat(wallet.balance.toString());

    if (balanceBefore < amount) {
      throw new BadRequestException(
        `Insufficient balance. Required: ₹${amount}, Available: ₹${balanceBefore}`,
      );
    }

    const balanceAfter = balanceBefore - amount;

    const transaction = this.transactionRepository.create({
      walletId: wallet.id,
      type: TransactionType.CALL_CHARGE,
      amount,
      balanceBefore,
      balanceAfter,
      status: TransactionStatus.COMPLETED,
      description: `Call charge ₹${amount} for call ${callId}`,
      callId,
    });

    await this.transactionRepository.save(transaction);

    wallet.balance = balanceAfter;
    await this.walletRepository.save(wallet);

    this.logger.log(
      `Deducted ₹${amount} for call ${callId}. New balance: ₹${balanceAfter}`,
    );

    return balanceAfter;
  }
}
