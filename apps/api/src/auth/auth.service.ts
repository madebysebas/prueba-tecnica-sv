import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoginDto } from './dto/auth.dto.js';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/user.entity.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async login(data: LoginDto, headerSecret?: string) {
    if (!headerSecret)
      throw new BadRequestException(
        'Debes enviar el secret (header X-Jwt-Secret)',
      );

    const user = await this.usersRepo.findOne({
      where: { username: data.username },
    });
    if (!user) throw new UnauthorizedException('El usuario no existe');

    if (data.password !== user.password)
      throw new UnauthorizedException('La contraseña es incorrecta');

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, username: user.username, role: user.role },
      { secret: headerSecret, algorithm: 'HS256' },
    );

    return { accessToken };
  }
}
