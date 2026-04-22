import { Controller, Post, Body, UseGuards, Headers, RawBodyRequest, Req } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';
import { User } from '../users/user.entity';
import {
  CreateOrderDto,
  CreateOrderResponseDto,
  VerifyPaymentDto,
  VerifyPaymentResponseDto,
} from './dto';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-order')
  @ApiOperation({
    summary: 'Create Razorpay order',
    description: 'Creates a Razorpay order for adding money to wallet',
  })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully',
    type: CreateOrderResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createOrder(
    @CurrentUser() user: User,
    @Body() dto: CreateOrderDto,
  ): Promise<CreateOrderResponseDto> {
    return this.paymentsService.createOrder(user.id, dto);
  }

  @Post('verify')
  @ApiOperation({
    summary: 'Verify payment',
    description:
      'Verifies Razorpay payment signature and adds money to wallet',
  })
  @ApiResponse({
    status: 200,
    description: 'Payment verified and wallet updated',
    type: VerifyPaymentResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid signature' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async verifyPayment(
    @CurrentUser() user: User,
    @Body() dto: VerifyPaymentDto,
  ): Promise<VerifyPaymentResponseDto> {
    return this.paymentsService.verifyPayment(user.id, dto);
  }

  @Post('webhook')
  @Public()
  @ApiOperation({ summary: 'Razorpay server-side webhook' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handleWebhook(
    @Req() req: RawBodyRequest<any>,
    @Headers('x-razorpay-signature') signature: string,
  ): Promise<{ received: boolean }> {
    const rawBody = req.rawBody?.toString() ?? JSON.stringify(req.body);
    await this.paymentsService.handleWebhook(rawBody, signature);
    return { received: true };
  }
}
