import { IsOptional, IsString, IsEnum, IsArray } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CallType } from '../../calls/call.entity';

export class FindMatchDto {
  @ApiPropertyOptional({
    description: 'Preferred language for the agent',
    example: 'en',
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    description: 'Preferred agent gender',
    enum: ['male', 'female', 'any'],
    example: 'female',
  })
  @IsOptional()
  @IsEnum(['male', 'female', 'any'])
  gender?: 'male' | 'female' | 'any';

  @ApiPropertyOptional({
    description: 'Preferred agent specialties',
    example: ['counseling', 'motivation'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specialties?: string[];

  @ApiPropertyOptional({
    description: 'Call type',
    enum: CallType,
    example: CallType.VIDEO,
  })
  @IsOptional()
  @IsEnum(CallType)
  callType?: CallType;
}
