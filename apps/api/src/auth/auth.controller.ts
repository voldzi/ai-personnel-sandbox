import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { CurrentUser } from './current-user.decorator';
import { Public } from './public.decorator';
import { AuthService } from './auth.service';
import { User } from '../database/entities';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  login(@Body() body: { email: string; password: string }, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.authService.login(body, request, response);
  }

  @Post('logout')
  logout(@CurrentUser() user: User, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.authService.logout(user, request, response);
  }

  @Get('me')
  me(@CurrentUser() user: User) {
    return { user: this.authService.toPublicUser(user) };
  }

  @Post('change-password')
  changePassword(@CurrentUser() user: User, @Body() body: { currentPassword: string; newPassword: string }, @Req() request: Request) {
    return this.authService.changePassword(user, body.currentPassword, body.newPassword, request);
  }
}
