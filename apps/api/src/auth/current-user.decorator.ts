import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../database/entities';

export const CurrentUser = createParamDecorator((_: unknown, context: ExecutionContext): User | null => {
  const request = context.switchToHttp().getRequest<{ user?: User }>();
  return request.user ?? null;
});
