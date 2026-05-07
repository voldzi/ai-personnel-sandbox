import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { User, UserRole } from '../database/entities';
import { AiGatewayService } from './ai-gateway.service';
import { AiUseCase } from './ai.types';

interface AskRequest {
  question?: string;
  demoSession?: string;
  useCase?: AiUseCase;
  syntheticData?: boolean;
  demoMode?: boolean;
  scenario?: unknown;
}

@Controller('ai')
export class AiController {
  constructor(private readonly aiGateway: AiGatewayService) {}

  @Get('runtime')
  runtime() {
    return this.aiGateway.getRuntimeStatus();
  }

  @Get('status')
  @Roles(UserRole.ADMIN)
  status() {
    return this.aiGateway.getAdminStatus();
  }

  @Post('ask')
  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  ask(@Body() body: AskRequest, @CurrentUser() user: User) {
    return this.aiGateway.answerAnalyticalQuestion({
      question: body.question ?? '',
      useCase: body.useCase,
      userId: user.id,
      demoSession: body.demoSession,
      syntheticData: body.syntheticData,
      demoMode: body.demoMode
    });
  }

  @Post('briefing')
  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  briefing(@Body() body: AskRequest, @CurrentUser() user: User) {
    return this.aiGateway.generateManagementBriefing({
      question: body.question ?? 'Vygeneruj briefing pro velení.',
      userId: user.id,
      demoSession: body.demoSession,
      syntheticData: body.syntheticData,
      demoMode: body.demoMode
    });
  }

  @Post('vacancy-drivers')
  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  vacancyDrivers(@Body() body: AskRequest, @CurrentUser() user: User) {
    return this.aiGateway.analyzeVacancyDrivers({
      question: body.question ?? 'Vysvětli hlavní příčiny neobsazenosti.',
      userId: user.id,
      demoSession: body.demoSession,
      syntheticData: body.syntheticData,
      demoMode: body.demoMode
    });
  }

  @Post('attrition-risk')
  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  attritionRisk(@Body() body: AskRequest, @CurrentUser() user: User) {
    return this.aiGateway.explainAttritionRisk({
      question: body.question ?? 'Vysvětli fluktuační riziko.',
      userId: user.id,
      demoSession: body.demoSession,
      syntheticData: body.syntheticData,
      demoMode: body.demoMode
    });
  }

  @Post('personnel-actions')
  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  personnelActions(@Body() body: AskRequest, @CurrentUser() user: User) {
    return this.aiGateway.recommendPersonnelActions({
      question: body.question ?? 'Doporuč opatření s nejvyšším dopadem.',
      userId: user.id,
      demoSession: body.demoSession,
      syntheticData: body.syntheticData,
      demoMode: body.demoMode
    });
  }

  @Post('scenario-explanation')
  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  scenarioExplanation(@Body() body: AskRequest, @CurrentUser() user: User) {
    return this.aiGateway.simulateScenarioExplanation({
      scenario: body.scenario ?? {},
      question: body.question ?? 'Vysvětli dopad what-if scénáře.',
      userId: user.id,
      demoSession: body.demoSession,
      syntheticData: body.syntheticData,
      demoMode: body.demoMode
    });
  }

  @Get('audit')
  @Roles(UserRole.ADMIN)
  audit() {
    return this.aiGateway.getAuditLog();
  }
}
