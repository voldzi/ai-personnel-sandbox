import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';

@Module({
  imports: [AiModule, AnalyticsModule],
  controllers: [ReportController],
  providers: [ReportService]
})
export class ReportModule {}
