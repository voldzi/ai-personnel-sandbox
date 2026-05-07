import { Module } from '@nestjs/common';
import { AnalyticsModule } from '../analytics/analytics.module';
import { AuthModule } from '../auth/auth.module';
import { AI_PROVIDER } from './ai-provider.interface';
import { AiGatewayService } from './ai-gateway.service';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { MockAiProvider } from './mock-ai.provider';
import { OpenAiProvider } from './openai.provider';

@Module({
  imports: [AnalyticsModule, AuthModule],
  controllers: [AiController],
  providers: [
    AiGatewayService,
    AiService,
    {
      provide: AI_PROVIDER,
      useFactory: () => {
        const apiKey = process.env.OPENAI_API_KEY;
        const requestedProvider = process.env.AI_PROVIDER ?? 'mock';
        const model = process.env.OPENAI_MODEL ?? 'gpt-4.1-mini';
        const timeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS ?? 30000);
        if (requestedProvider === 'openai' && apiKey) {
          return new OpenAiProvider({ apiKey, model, timeoutMs: Number.isFinite(timeoutMs) ? timeoutMs : 30000 });
        }

        if (requestedProvider === 'openai' && !apiKey) {
          return new MockAiProvider('AI_PROVIDER=openai, ale OPENAI_API_KEY není nastavený. Gateway bezpečně používá mock provider.');
        }

        return new MockAiProvider();
      }
    }
  ],
  exports: [AiGatewayService, AiService]
})
export class AiModule {}
