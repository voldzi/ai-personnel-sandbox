import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { IS_PUBLIC_KEY } from './public.decorator';
import { ROLES_KEY } from './roles.decorator';
import { verifySessionToken } from './session';
import { User, UserRole } from '../database/entities';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly dataSource: DataSource,
    private readonly reflector: Reflector
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ cookies?: Record<string, string>; user?: User }>();
    const secret = process.env.AUTH_SESSION_SECRET;
    if (!secret || secret.length < 32) {
      throw new UnauthorizedException('Authentication is not configured.');
    }

    const payload = verifySessionToken(request.cookies?.sandbox_session, secret);
    if (!payload) {
      throw new UnauthorizedException('Authentication required.');
    }

    const user = await this.dataSource.getRepository(User).findOne({ where: { id: payload.userId, isActive: true } });
    if (!user) {
      throw new UnauthorizedException('User is inactive or missing.');
    }

    const roles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (roles?.length && !roles.includes(user.role)) {
      throw new ForbiddenException('Insufficient role.');
    }

    request.user = user;
    return true;
  }
}
