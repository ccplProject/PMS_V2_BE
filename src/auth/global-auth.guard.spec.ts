import { Controller, Get, INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { jwtConstants } from './constants';
import { GlobalAuthGuard } from './global-auth.guard';
import { JwtStrategy } from './jwt.strategy';
import { Public } from './public.decorator';

@Controller()
class DummyController {
  @Get('private') priv() { return 'secret'; }
  @Public() @Get('open') open() { return 'open'; }
}

describe('GlobalAuthGuard', () => {
  let app: INestApplication;
  let jwt: JwtService;

  beforeAll(async () => {
    const mod = await Test.createTestingModule({
      imports: [PassportModule, JwtModule.register({ secret: jwtConstants.secret, signOptions: { expiresIn: '2h' } })],
      controllers: [DummyController],
      providers: [JwtStrategy, { provide: APP_GUARD, useClass: GlobalAuthGuard }],
    }).compile();
    app = mod.createNestApplication();
    await app.init();
    jwt = mod.get(JwtService);
  });
  afterAll(async () => { await app.close(); delete process.env.AUTH_ENFORCE; });

  it('rejects a protected route without a token', () => request(app.getHttpServer()).get('/private').expect(401));
  it('rejects a garbage token', () => request(app.getHttpServer()).get('/private').set('Authorization', 'Bearer nonsense').expect(401));
  it('accepts a valid token', () => {
    const token = jwt.sign({ username: 'u', sub: 5 });
    return request(app.getHttpServer()).get('/private').set('Authorization', `Bearer ${token}`).expect(200);
  });
  it('lets @Public() routes through without a token', () => request(app.getHttpServer()).get('/open').expect(200));
  it('can be switched off with AUTH_ENFORCE=false (rollback switch)', async () => {
    process.env.AUTH_ENFORCE = 'false';
    await request(app.getHttpServer()).get('/private').expect(200);
    delete process.env.AUTH_ENFORCE;
  });
});
