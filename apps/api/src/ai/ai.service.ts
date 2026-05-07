import { Injectable } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';

@Injectable()
export class AiService {
  constructor(private readonly gateway: AiGatewayService) {}

  async ask(question: string, options: { userId?: string; demoSession?: string; queryType?: string } = {}) {
    return this.gateway.answerAnalyticalQuestion({
      question: question?.trim() || 'Shrň aktuální personální rizika.',
      userId: options.userId,
      demoSession: options.demoSession,
      syntheticData: true,
      demoMode: true
    });
  }

  async generateManagementNarrative(question: string) {
    const response = await this.gateway.generateManagementBriefing({
      question,
      syntheticData: true,
      demoMode: true
    });

    return {
      provider: response.provider as 'mock' | 'openai',
      model: response.model,
      text: response.answer
    };
  }

  getAuditLog() {
    return this.gateway.getAuditLog();
  }
}
