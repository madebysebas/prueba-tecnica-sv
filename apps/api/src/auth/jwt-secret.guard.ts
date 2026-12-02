import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { UserRoleType } from '../users/user.entity.js';
import { Reflector } from '@nestjs/core';

export const ROLES_KEY = 'roles';

export interface JwtUserPayload {
  sub: number;
  username: string;
  role: UserRoleType;
}

@Injectable()
export class JwtSecretGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  private extractToken(req: Request): string | undefined {
    const method = req.method.toUpperCase();

    if (method === 'GET') {
      const authHeader = req.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
      }

      return undefined;
    }

    if (typeof req.body?.token === 'string' && req.body?.token.trim()) {
      return req.body.token.trim();
    }

    return undefined;
  }

  private extractSecret(req: Request): string | undefined {
    const headerSecret = req.headers['x-jwt-secret'];
    if (typeof headerSecret === 'string' && headerSecret.trim()) {
      return headerSecret.trim();
    }

    if (typeof req.body?.secret === 'string' && req.body.secret.trim()) {
      return req.body.secret.trim();
    }
    return undefined;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();

    const token = this.extractToken(req);
    const secret = this.extractSecret(req);

    if (!secret)
      throw new UnauthorizedException('Falta el header X-Jwt-Secret');

    if (!token) throw new UnauthorizedException('Token JWT faltante');

    let payload: JwtUserPayload;

    try {
      payload = await this.jwtService.verifyAsync(token, {
        secret,
        algorithms: ['HS256'],
      });
    } catch (error) {
      throw new UnauthorizedException(
        'Token JWT invalido o firma no coincide con el secret',
      );
    }

    (req as Request & { user: JwtUserPayload }).user = payload;

    const requiredRoles = this.reflector.getAllAndOverride<UserRoleType[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (requiredRoles?.length && !requiredRoles.includes(payload.role)) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción',
      );
    }

    return true;
  }
}
