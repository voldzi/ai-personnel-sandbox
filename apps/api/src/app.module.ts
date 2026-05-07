import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AiModule } from './ai/ai.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AuthModule } from './auth/auth.module';
import { createDataSourceOptions } from './database/data-source';
import { DocumentsModule } from './documents/documents.module';
import { ReportModule } from './report/report.module';
import { AutoSeedService } from './seed/auto-seed.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(createDataSourceOptions()),
    AuthModule,
    AdminModule,
    AnalyticsModule,
    AiModule,
    DocumentsModule,
    ReportModule
  ],
  providers: [AutoSeedService]
})
export class AppModule {}
