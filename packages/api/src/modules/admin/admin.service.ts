import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, Between } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { AdminUser } from '../users/admin-user.entity';
import { Agent, ApprovalStatus, KycStatus } from '../agents/agent.entity';
import { User } from '../users/user.entity';
import { Call } from '../calls/call.entity';
import { WalletTransaction } from '../wallet/wallet-transaction.entity';
import { AdminLoginDto, KycReviewDto, UpdateHostStatusDto, UpdateUserStatusDto, AdminListQueryDto } from './dto/admin.dto';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(AdminUser)
    private adminRepo: Repository<AdminUser>,
    @InjectRepository(Agent)
    private agentRepo: Repository<Agent>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Call)
    private callRepo: Repository<Call>,
    @InjectRepository(WalletTransaction)
    private txRepo: Repository<WalletTransaction>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  // ─── AUTH ─────────────────────────────────────────────────────────────────

  async login(dto: AdminLoginDto) {
    const admin = await this.adminRepo.findOne({ where: { email: dto.email, isActive: true } });
    if (!admin) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, admin.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    await this.adminRepo.update(admin.id, { lastLoginAt: new Date() });

    const secret = this.configService.get('JWT_ADMIN_SECRET') || this.configService.get('JWT_ACCESS_SECRET');
    const token = await this.jwtService.signAsync(
      { sub: admin.id, email: admin.email, role: admin.role, type: 'admin' },
      { secret, expiresIn: '8h' },
    );

    return { token, admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } };
  }

  // ─── DASHBOARD STATS ──────────────────────────────────────────────────────

  async getDashboardStats() {
    const [totalUsers, totalHosts, totalCalls, pendingKyc, activeHosts] = await Promise.all([
      this.userRepo.count(),
      this.agentRepo.count(),
      this.callRepo.count(),
      this.agentRepo.count({ where: { kycStatus: KycStatus.PENDING } }),
      this.agentRepo.count({ where: { approvalStatus: ApprovalStatus.APPROVED } }),
    ]);

    const revenueResult = await this.callRepo
      .createQueryBuilder('c')
      .select('COALESCE(SUM(c.totalCharge), 0)', 'total')
      .getRawOne();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [todayUsers, todayCalls] = await Promise.all([
      this.userRepo.count({ where: { createdAt: Between(todayStart, new Date()) as any } }),
      this.callRepo.count({ where: { createdAt: Between(todayStart, new Date()) as any } }),
    ]);

    return {
      totalUsers,
      totalHosts,
      totalCalls,
      pendingKyc,
      activeHosts,
      totalRevenue: parseFloat(revenueResult?.total || '0'),
      todayUsers,
      todayCalls,
    };
  }

  // ─── KYC MANAGEMENT ───────────────────────────────────────────────────────

  async getPendingKyc() {
    return this.agentRepo.find({
      where: { kycStatus: KycStatus.PENDING },
      order: { updatedAt: 'ASC' },
    });
  }

  async reviewKyc(agentId: string, dto: KycReviewDto) {
    const agent = await this.agentRepo.findOne({ where: { id: agentId } });
    if (!agent) throw new NotFoundException('Host not found');
    if (agent.kycStatus !== KycStatus.PENDING) {
      throw new BadRequestException(`KYC is already ${agent.kycStatus}`);
    }

    const updates: Partial<Agent> = {
      kycStatus: dto.action === 'approved' ? KycStatus.APPROVED : KycStatus.REJECTED,
    };

    if (dto.action === 'approved') {
      updates.approvalStatus = ApprovalStatus.APPROVED;
    } else {
      updates.approvalStatus = ApprovalStatus.REJECTED;
    }

    await this.agentRepo.update(agentId, updates);
    this.logger.log(`KYC ${dto.action} for agent ${agentId}${dto.reason ? ` — ${dto.reason}` : ''}`);
    return { success: true, agentId, action: dto.action };
  }

  // ─── HOST MANAGEMENT ──────────────────────────────────────────────────────

  async listHosts(query: AdminListQueryDto) {
    const { page = 1, limit = 20, search, status } = query;
    const skip = (page - 1) * limit;

    const qb = this.agentRepo.createQueryBuilder('a').orderBy('a.createdAt', 'DESC');

    if (search) {
      qb.andWhere('(a.name ILIKE :s OR a.phone ILIKE :s)', { s: `%${search}%` });
    }
    if (status) {
      qb.andWhere('a.approvalStatus = :status', { status });
    }

    const [hosts, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { hosts, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getHost(agentId: string) {
    const agent = await this.agentRepo.findOne({ where: { id: agentId } });
    if (!agent) throw new NotFoundException('Host not found');
    return agent;
  }

  async updateHostStatus(agentId: string, dto: UpdateHostStatusDto) {
    const agent = await this.agentRepo.findOne({ where: { id: agentId } });
    if (!agent) throw new NotFoundException('Host not found');

    const statusMap: Record<string, any> = {
      active: ApprovalStatus.APPROVED,
      suspended: ApprovalStatus.SUSPENDED,
      inactive: ApprovalStatus.REJECTED,
    };

    await this.agentRepo.update(agentId, { approvalStatus: statusMap[dto.status] });
    this.logger.log(`Host ${agentId} status → ${dto.status}${dto.reason ? ` (${dto.reason})` : ''}`);
    return { success: true, agentId, status: dto.status };
  }

  // ─── USER MANAGEMENT ──────────────────────────────────────────────────────

  async listUsers(query: AdminListQueryDto) {
    const { page = 1, limit = 20, search, status } = query;
    const skip = (page - 1) * limit;

    const qb = this.userRepo.createQueryBuilder('u').orderBy('u.createdAt', 'DESC');

    if (search) {
      qb.andWhere('(u.phone ILIKE :s OR u.name ILIKE :s)', { s: `%${search}%` });
    }
    if (status) {
      const isActive = status === 'active';
      qb.andWhere('u.isActive = :isActive', { isActive });
    }

    const [users, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { users, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getUser(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateUserStatus(userId: string, dto: UpdateUserStatusDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const isActive = dto.status === 'active';
    await this.userRepo.update(userId, { isActive });
    this.logger.log(`User ${userId} status → ${dto.status}${dto.reason ? ` (${dto.reason})` : ''}`);
    return { success: true, userId, status: dto.status };
  }

  // ─── CALL LOGS ────────────────────────────────────────────────────────────

  async listCalls(query: AdminListQueryDto) {
    const { page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const [calls, total] = await this.callRepo.findAndCount({
      relations: ['agent'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return { calls, total, page, limit, pages: Math.ceil(total / limit) };
  }

  // ─── TRANSACTIONS ─────────────────────────────────────────────────────────

  async listTransactions(query: AdminListQueryDto) {
    const { page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const [transactions, total] = await this.txRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return { transactions, total, page, limit, pages: Math.ceil(total / limit) };
  }

  // ─── REVENUE ANALYTICS ────────────────────────────────────────────────────

  async getRevenueAnalytics(range: '7d' | '30d' | '90d' = '30d') {
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const daily = await this.callRepo
      .createQueryBuilder('c')
      .select("DATE(c.createdAt)", 'date')
      .addSelect('COUNT(*)', 'calls')
      .addSelect('COALESCE(SUM(c.totalCharge), 0)', 'revenue')
      .where('c.createdAt >= :since', { since })
      .andWhere("c.status = 'ended'")
      .groupBy("DATE(c.createdAt)")
      .orderBy("DATE(c.createdAt)", 'ASC')
      .getRawMany();

    const totals = await this.callRepo
      .createQueryBuilder('c')
      .select('COUNT(*)', 'totalCalls')
      .addSelect('COALESCE(SUM(c.totalCharge), 0)', 'totalRevenue')
      .addSelect('COALESCE(AVG(c.durationSeconds), 0)', 'avgDuration')
      .where('c.createdAt >= :since', { since })
      .andWhere("c.status = 'ended'")
      .getRawOne();

    return {
      range,
      daily: daily.map(r => ({
        date: r.date,
        calls: parseInt(r.calls),
        revenue: parseFloat(r.revenue),
      })),
      totals: {
        calls: parseInt(totals?.totalCalls || '0'),
        revenue: parseFloat(totals?.totalRevenue || '0'),
        avgDurationSeconds: parseFloat(totals?.avgDuration || '0'),
      },
    };
  }
}
