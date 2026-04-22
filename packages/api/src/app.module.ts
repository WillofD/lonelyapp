import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { APP_FILTER, APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CommonModule } from './common/common.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { AgentsModule } from './modules/agents/agents.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { AgoraModule } from './modules/agora/agora.module';
import { CallsModule } from './modules/calls/calls.module';
import { PresenceModule } from './modules/presence/presence.module';
import { WebsocketModule } from './modules/websocket/websocket.module';
import { MatchingModule } from './modules/matching/matching.module';
import { AdminModule } from './modules/admin/admin.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Database (PostgreSQL)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: configService.get('DB_SYNCHRONIZE') === 'true',
        logging: configService.get('DB_LOGGING') === 'true',
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        migrationsRun: false,
      }),
      inject: [ConfigService],
    }),

    // Bull Queue (Redis)
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const useTls = (configService.get('BULL_REDIS_TLS') || configService.get('REDIS_TLS') || 'false') === 'true';

        const redisConfig: any = {
          host: configService.get('BULL_REDIS_HOST') || configService.get('REDIS_HOST'),
          port: configService.get('BULL_REDIS_PORT') || configService.get('REDIS_PORT'),
          password:
            configService.get('BULL_REDIS_PASSWORD') || configService.get('REDIS_PASSWORD'),
          db: configService.get('BULL_REDIS_DB') || 0,
        };

        // Add TLS support for Upstash or other cloud providers
        if (useTls) {
          redisConfig.tls = {
            rejectUnauthorized: false,
          };
        }

        return { redis: redisConfig };
      },
      inject: [ConfigService],
    }),

    // Common module (Redis, utilities)
    CommonModule,

    // Feature Modules
    AuthModule,
    UsersModule,
    AgentsModule,
    WalletModule,
    PaymentsModule,
    AgoraModule,
    CallsModule,
    PresenceModule,
    WebsocketModule,
    MatchingModule,
    AdminModule,
    // NotificationsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Global JWT Auth Guard
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Global Exception Filters
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // Global Interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
