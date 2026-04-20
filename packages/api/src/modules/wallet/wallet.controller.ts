import {
  Controller, Get, Post, Body, Query, UseGuards, ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';
import { User } from '../users/user.entity';
import {
  WalletResponseDto,
  TransactionListResponseDto,
  ListTransactionsDto,
} from './dto';

@ApiTags('Wallet')
@Controller('wallet')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user wallet' })
  @ApiResponse({ status: 200, type: WalletResponseDto })
  async getWallet(@CurrentUser() user: User): Promise<WalletResponseDto> {
    return this.walletService.getUserWallet(user.id);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get wallet transaction history' })
  @ApiResponse({ status: 200, type: TransactionListResponseDto })
  async getTransactions(
    @CurrentUser() user: User,
    @Query() dto: ListTransactionsDto,
  ): Promise<TransactionListResponseDto> {
    return this.walletService.getTransactions(user.id, dto);
  }

  // DEV ONLY — disabled in production
  @Post('dev/add-credits')
  @ApiOperation({ summary: '[DEV] Add test credits without payment' })
  async devAddCredits(
    @CurrentUser() user: User,
    @Body() body: { amount: number },
  ) {
    if (process.env.NODE_ENV === 'production') {
      throw new ForbiddenException('Not available in production');
    }
    const amount = Math.min(body.amount || 1000, 5000);
    const newBalance = await this.walletService.addMoney(user.id, amount, null);
    return { success: true, added: amount, newBalance };
  }
}
