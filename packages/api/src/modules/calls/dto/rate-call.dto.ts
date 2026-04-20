import { IsInt, Min, Max, IsOptional, IsString, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class RateCallDto {
  @ApiProperty({ description: 'Rating from 1 to 5 stars', minimum: 1, maximum: 5, example: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({ description: 'Written review', example: 'Very helpful and friendly!' })
  @IsOptional()
  @IsString()
  review?: string;

  @ApiPropertyOptional({
    description: 'Quick feedback tags',
    example: ['friendly', 'helpful', 'good-listener'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class RateCallResponseDto {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;

  @ApiProperty()
  ratingId: string;

  @ApiProperty()
  agentNewRating: number;
}
