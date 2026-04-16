import { ApiProperty } from '@nestjs/swagger';

export class EndCallResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Call ended successfully' })
  message: string;

  @ApiProperty({ example: 600 })
  duration: number;

  @ApiProperty({ example: 50 })
  totalCharge: number;

  @ApiProperty({ example: 450 })
  remainingBalance: number;
}
