import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

@Injectable()
export class JwtSecretGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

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
    const headerSecret = req.headers['X-Jwt-Secret'];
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

    if (!token || !secret) {
      throw new UnauthorizedException(
        'Se requieren token JWT y secret en la petición',
      );
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret,
        algorithms: ['HS256'],
      });
      ((req as Request) && { userRole: '' }).userRole = payload?.userRole;
      return true;
    } catch (error) {
      throw new UnauthorizedException(
        'Token JWT invalido o firma no coincide con el secret',
      );
    }
  }
}
