import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { CallsController } from './calls.controller';
import { CallsService } from './calls.service';
import { BillingProcessor, BILLING_QUEUE } from './billing.processor';
import { Call } from './call.entity';
import { CallRating } from './call-rating.entity';
import { WalletModule } from '../wallet/wallet.module';
import { AgentsModule } from '../agents/agents.module';
import { AgoraModule } from '../agora/agora.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Call, CallRating]),
    BullModule.registerQueue({ name: BILLING_QUEUE }),
    WalletModule,
    AgentsModule,
    AgoraModule,
  ],
  controllers: [CallsController],
  providers: [CallsService, BillingProcessor],
  exports: [CallsService],
})
export class CallsModule {}
