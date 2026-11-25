import { AppService } from './app.service';
import { Controller, Get, Request, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { Public } from './auth/public.decorator';
import { LocalAuthGuard } from './auth/local-auth.guard';
import { AuthService } from './auth/auth.service';
@Controller()
export class AppController {
  constructor(private readonly appService: AppService, private authService: AuthService) { }


  @Public() // LocalAuthGuard below checks username/password
  @UseGuards(LocalAuthGuard)
  @Post('auth/login')
  async login(@Request() req) {
    return this.authService.login(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }

  @Public()
  @Get('role')
  getRole() {
    return 'data is working';
  }

  @Get('notification')
  async notification() {
    return await this.appService.notification();
  }

  @Public()
  @Get()
  async getHello() {
    return await this.appService.getHello();
  }

}
