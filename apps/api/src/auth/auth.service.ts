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

  private findByUsername(username: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { username } });
  }

  private findByUsernameAndPasword(
    username: string,
    password: string,
  ): Promise<User | null> {
    return this.usersRepo.findOne({ where: { username, password } });
  }

  private async issueToken(userRol: string, secret: string) {
    const accessToken = await this.jwtService.signAsync(
      { sub: userRol },
      { secret, algorithm: 'HS256' },
    );

    return { accessToken };
  }

  async login(data: LoginDto, headerSecret?: string) {
    if (!headerSecret)
      throw new BadRequestException(
        'Debes enviar el secret (header X-Jwt-Secret)',
      );

    const user = await this.findByUsername(data.username);
    if (!user) throw new UnauthorizedException('El usuario no existe');

    const valid = await this.findByUsernameAndPasword(
      data.username,
      data.password,
    );
    if (!valid) throw new UnauthorizedException('Credenciales invalidas');

    return await this.issueToken(valid.role, headerSecret);
  }
}
