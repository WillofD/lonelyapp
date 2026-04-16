import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min, Max } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({
    example: 500,
    description: 'Amount to add to wallet in ₹',
    minimum: 10,
    maximum: 50000,
  })
  @IsNumber()
  @Min(10)
  @Max(50000)
  amount: number;
}

export class CreateOrderResponseDto {
  @ApiProperty({ example: 'order_xyz123' })
  orderId: string;

  @ApiProperty({ example: 500 })
  amount: number;

  @ApiProperty({ example: 'INR' })
  currency: string;

  @ApiProperty({ example: 'rzp_test_SeHy7y7eFROaHX' })
  key: string;
}
