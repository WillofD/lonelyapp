import { Controller, Get, Query, UseGuards } from '@nestjs/common';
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
  @ApiOperation({
    summary: 'Get current user wallet',
    description: 'Returns wallet balance and statistics for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Wallet retrieved successfully',
    type: WalletResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getWallet(@CurrentUser() user: User): Promise<WalletResponseDto> {
    return this.walletService.getUserWallet(user.id);
  }

  @Get('transactions')
  @ApiOperation({
    summary: 'Get wallet transaction history',
    description:
      'Returns paginated transaction history with optional filters (type, status, date range)',
  })
  @ApiResponse({
    status: 200,
    description: 'Transactions retrieved successfully',
    type: TransactionListResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getTransactions(
    @CurrentUser() user: User,
    @Query() dto: ListTransactionsDto,
  ): Promise<TransactionListResponseDto> {
    return this.walletService.getTransactions(user.id, dto);
  }
}
