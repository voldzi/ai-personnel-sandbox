import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { AuthAuditLog, User, UserRole } from '../database/entities';
import { hashPassword, validatePassword, verifyPassword } from './password';
import { RateLimitService } from './rate-limit.service';
import { createSessionToken } from './session';

const SESSION_TTL_SECONDS = 8 * 60 * 60;

interface LoginInput {
  email: string;
  password: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly rateLimit: RateLimitService
  ) {}

  async ensureInitialAdmin(): Promise<void> {
    const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.INITIAL_ADMIN_PASSWORD;
    const displayName = process.env.INITIAL_ADMIN_DISPLAY_NAME?.trim() || 'Demo Admin';
    if (!email || !password) {
      return;
    }

    const repo = this.dataSource.getRepository(User);
    const existing = await repo.findOne({ where: { email } });
    if (existing) {
      return;
    }

    const errors = validatePassword(password);
    if (errors.length > 0) {
      throw new Error(`INITIAL_ADMIN_PASSWORD does not meet policy: ${errors.join(' ')}`);
    }

    await repo.save(
      repo.create({
        email,
        displayName,
        role: UserRole.ADMIN,
        isActive: true,
        passwordHash: await hashPassword(password)
      })
    );
  }

  async login(input: LoginInput, request: Request, response: Response) {
    const email = input.email?.trim().toLowerCase();
    const key = `login:${request.ip}:${email}`;
    const userRepo = this.dataSource.getRepository(User);
    const user = email ? await userRepo.findOne({ where: { email } }) : null;

    if (!user || !user.isActive || !(await verifyPassword(input.password ?? '', user.passwordHash))) {
      this.rateLimit.assertAllowed(key, 5, 15 * 60 * 1000);
      await this.audit(user?.id ?? null, 'LOGIN', request, false);
      throw new UnauthorizedException('Invalid credentials.');
    }

    this.rateLimit.reset(key);
    user.lastLoginAt = new Date();
    await userRepo.save(user);
    await this.audit(user.id, 'LOGIN', request, true);

    this.setSessionCookie(response, user);
    return { user: this.toPublicUser(user) };
  }

  async logout(user: User | null, request: Request, response: Response) {
    this.clearSessionCookie(response);
    await this.audit(user?.id ?? null, 'LOGOUT', request, true);
    return { ok: true };
  }

  async changePassword(user: User, currentPassword: string, newPassword: string, request: Request) {
    if (!(await verifyPassword(currentPassword ?? '', user.passwordHash))) {
      await this.audit(user.id, 'CHANGE_PASSWORD', request, false);
      throw new UnauthorizedException('Current password is invalid.');
    }

    const errors = validatePassword(newPassword ?? '');
    if (errors.length > 0) {
      throw new BadRequestException({ message: 'Password policy failed.', errors });
    }

    user.passwordHash = await hashPassword(newPassword);
    await this.dataSource.getRepository(User).save(user);
    await this.audit(user.id, 'CHANGE_PASSWORD', request, true);
    return { ok: true };
  }

  toPublicUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt
    };
  }

  private setSessionCookie(response: Response, user: User): void {
    const secret = process.env.AUTH_SESSION_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error('AUTH_SESSION_SECRET must be set and at least 32 characters long.');
    }

    const token = createSessionToken({ userId: user.id, role: user.role }, secret, SESSION_TTL_SECONDS);
    response.cookie('sandbox_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_TTL_SECONDS * 1000,
      path: '/'
    });
  }

  private clearSessionCookie(response: Response): void {
    response.clearCookie('sandbox_session', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    });
  }

  private async audit(userId: string | null, eventType: string, request: Request, success: boolean) {
    await this.dataSource.getRepository(AuthAuditLog).save({
      userId,
      eventType,
      ipAddress: request.ip ?? null,
      userAgent: request.headers['user-agent'] ?? null,
      success
    });
  }
}
