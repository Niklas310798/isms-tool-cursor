import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { UsersModule } from './modules/users/users.module';
import { InformationsverbaendeModule } from './modules/informationsverbaende/verbund.module';
import { AssetsModule } from './modules/assets/assets.module';
import { AiModule } from './modules/ai/ai.module';
import { BSIModule } from './modules/bsi/bsi.module';
import { ProtectionNeedsModule } from './modules/protection-needs/protection-needs.module';
import { MeasuresModule } from './modules/measures/measures.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),
    PrismaModule,
    TenantsModule,
    UsersModule,
    InformationsverbaendeModule,
    AssetsModule,
    AiModule,
    BSIModule,
    ProtectionNeedsModule,
    MeasuresModule,
  ],
})
export class AppModule {}

