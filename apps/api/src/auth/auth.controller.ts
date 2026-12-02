import { Controller, Get, Headers, Query } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/auth.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('login')
  login(
    @Query() data: LoginDto,
    @Headers('X-Jwt-Secret') headerSecret: string,
  ) {
    return this.authService.login(
      { username: data.username, password: data.password },
      headerSecret,
    );
  }
}
