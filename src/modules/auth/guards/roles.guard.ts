import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    const userRoles = Array.isArray(user.roles) ? user.roles : [user.roles];
    const normalizedRequiredRoles = requiredRoles.map((r) => r.toUpperCase());
    const normalizedUserRoles = userRoles.map((r) => r.toUpperCase());

    if (
      !normalizedUserRoles ||
      !normalizedRequiredRoles.some((role) =>
        normalizedUserRoles.includes(role),
      )
    ) {
      throw new ForbiddenException('Insufficient role');
    }

    return true;
  }
}
