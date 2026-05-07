import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { User, UserRole } from '../database/entities';
import { AdminService } from './admin.service';

@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  listUsers(@CurrentUser() user: User) {
    return this.adminService.listUsers(user.id);
  }

  @Post('users')
  createUser(@CurrentUser() user: User, @Body() body: { email: string; displayName: string; password: string; role: UserRole }) {
    return this.adminService.createUser(user.id, body);
  }

  @Patch('users/:id')
  updateUser(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() body: { displayName?: string; role?: UserRole; isActive?: boolean }
  ) {
    return this.adminService.updateUser(user.id, id, body);
  }

  @Post('users/:id/reset-password')
  resetPassword(@CurrentUser() user: User, @Param('id') id: string, @Body() body: { password: string }) {
    return this.adminService.resetPassword(user.id, id, body.password);
  }

  @Patch('users/:id/deactivate')
  deactivate(@CurrentUser() user: User, @Param('id') id: string) {
    return this.adminService.deactivate(user.id, id);
  }
}
