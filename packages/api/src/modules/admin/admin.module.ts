import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminJwtGuard } from './guards/admin-jwt.guard';
import { AdminUser } from '../users/admin-user.entity';
import { Agent } from '../agents/agent.entity';
import { User } from '../users/user.entity';
import { Call } from '../calls/call.entity';
import { WalletTransaction } from '../wallet/wallet-transaction.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([AdminUser, Agent, User, Call, WalletTransaction]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_ADMIN_SECRET') || configService.get('JWT_ACCESS_SECRET'),
        signOptions: { expiresIn: '8h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AdminController],
  providers: [AdminService, AdminJwtGuard],
  exports: [AdminService],
})
export class AdminModule {}
