import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { RateLimitService } from './rate-limit.service';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    RateLimitService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard
    }
  ],
  exports: [AuthService, RateLimitService]
})
export class AuthModule implements OnApplicationBootstrap {
  constructor(private readonly authService: AuthService) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.authService.ensureInitialAdmin();
  }
}
