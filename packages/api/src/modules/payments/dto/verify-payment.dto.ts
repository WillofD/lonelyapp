import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class VerifyPaymentDto {
  @ApiProperty({ example: 'order_xyz123' })
  @IsString()
  @IsNotEmpty()
  razorpayOrderId: string;

  @ApiProperty({ example: 'pay_abc456' })
  @IsString()
  @IsNotEmpty()
  razorpayPaymentId: string;

  @ApiProperty({ example: 'signature_xyz789' })
  @IsString()
  @IsNotEmpty()
  razorpaySignature: string;
}

export class VerifyPaymentResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Payment verified successfully' })
  message: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  paymentId: string;

  @ApiProperty({ example: 500 })
  amount: number;

  @ApiProperty({ example: 1500 })
  newBalance: number;
}
