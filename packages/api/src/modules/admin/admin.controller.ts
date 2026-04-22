import {
  Controller, Post, Get, Patch, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminJwtGuard } from './guards/admin-jwt.guard';
import {
  AdminLoginDto, KycReviewDto, UpdateHostStatusDto,
  UpdateUserStatusDto, AdminListQueryDto,
} from './dto/admin.dto';
import { Public } from '../auth/decorators/public.decorator';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ─── AUTH ─────────────────────────────────────────────────────────────────

  @Public()
  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: AdminLoginDto) {
    return this.adminService.login(dto);
  }

  // ─── DASHBOARD ────────────────────────────────────────────────────────────

  @UseGuards(AdminJwtGuard)
  @Get('dashboard/stats')
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  // ─── KYC ──────────────────────────────────────────────────────────────────

  @UseGuards(AdminJwtGuard)
  @Get('kyc/pending')
  getPendingKyc() {
    return this.adminService.getPendingKyc();
  }

  @UseGuards(AdminJwtGuard)
  @Patch('kyc/:agentId/review')
  reviewKyc(@Param('agentId') agentId: string, @Body() dto: KycReviewDto) {
    return this.adminService.reviewKyc(agentId, dto);
  }

  // ─── HOSTS ────────────────────────────────────────────────────────────────

  @UseGuards(AdminJwtGuard)
  @Get('hosts')
  listHosts(@Query() query: AdminListQueryDto) {
    return this.adminService.listHosts(query);
  }

  @UseGuards(AdminJwtGuard)
  @Get('hosts/:id')
  getHost(@Param('id') id: string) {
    return this.adminService.getHost(id);
  }

  @UseGuards(AdminJwtGuard)
  @Patch('hosts/:id/status')
  updateHostStatus(@Param('id') id: string, @Body() dto: UpdateHostStatusDto) {
    return this.adminService.updateHostStatus(id, dto);
  }

  // ─── USERS ────────────────────────────────────────────────────────────────

  @UseGuards(AdminJwtGuard)
  @Get('users')
  listUsers(@Query() query: AdminListQueryDto) {
    return this.adminService.listUsers(query);
  }

  @UseGuards(AdminJwtGuard)
  @Get('users/:id')
  getUser(@Param('id') id: string) {
    return this.adminService.getUser(id);
  }

  @UseGuards(AdminJwtGuard)
  @Patch('users/:id/status')
  updateUserStatus(@Param('id') id: string, @Body() dto: UpdateUserStatusDto) {
    return this.adminService.updateUserStatus(id, dto);
  }

  // ─── CALLS ────────────────────────────────────────────────────────────────

  @UseGuards(AdminJwtGuard)
  @Get('calls')
  listCalls(@Query() query: AdminListQueryDto) {
    return this.adminService.listCalls(query);
  }

  // ─── TRANSACTIONS ─────────────────────────────────────────────────────────

  @UseGuards(AdminJwtGuard)
  @Get('transactions')
  listTransactions(@Query() query: AdminListQueryDto) {
    return this.adminService.listTransactions(query);
  }

  // ─── ANALYTICS ────────────────────────────────────────────────────────────

  @UseGuards(AdminJwtGuard)
  @Get('analytics/revenue')
  getRevenue(@Query('range') range: '7d' | '30d' | '90d') {
    return this.adminService.getRevenueAnalytics(range || '30d');
  }
}
