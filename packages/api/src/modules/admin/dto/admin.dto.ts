import { IsString, IsIn, IsOptional } from 'class-validator';

export class AdminLoginDto {
  @IsString()
  email: string;

  @IsString()
  password: string;
}

export class KycReviewDto {
  @IsIn(['approved', 'rejected'])
  action: 'approved' | 'rejected';

  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdateHostStatusDto {
  @IsIn(['active', 'suspended', 'inactive'])
  status: 'active' | 'suspended' | 'inactive';

  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdateUserStatusDto {
  @IsIn(['active', 'suspended', 'deleted'])
  status: 'active' | 'suspended' | 'deleted';

  @IsOptional()
  @IsString()
  reason?: string;
}

export class AdminListQueryDto {
  @IsOptional()
  page?: number;

  @IsOptional()
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
