import { Body, Controller, Get, Post } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../database/entities';
import { AnalyticsService, ScenarioParameters } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  getOverview() {
    return this.analyticsService.getOverview();
  }

  @Get('vacancy')
  getVacancyDashboard() {
    return this.analyticsService.getVacancyDashboard();
  }

  @Get('attrition')
  getAttritionDashboard() {
    return this.analyticsService.getAttritionDashboard();
  }

  @Get('career')
  getCareerRecommendations() {
    return this.analyticsService.getCareerRecommendations();
  }

  @Get('capabilities')
  getCapabilityDashboard() {
    return this.analyticsService.getCapabilityDashboard();
  }

  @Get('general-briefing')
  getGeneralBriefing() {
    return this.analyticsService.getGeneralBriefing();
  }

  @Get('scenario')
  getScenarioHistory() {
    return this.analyticsService.getScenarioHistory();
  }

  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  @Post('scenario')
  runScenario(@Body() parameters: ScenarioParameters) {
    return this.analyticsService.runScenario(parameters);
  }
}
