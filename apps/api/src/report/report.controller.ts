import { Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { User, UserRole } from '../database/entities';
import { ReportService } from './report.service';

@Controller('report')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('management')
  getManagementReport(@CurrentUser() user: User) {
    return this.reportService.generateManagementReport(user.id);
  }

  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  @Post('management')
  generateManagementReport(@CurrentUser() user: User) {
    return this.reportService.generateManagementReport(user.id);
  }
}
