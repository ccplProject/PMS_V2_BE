import { Body, Controller, INestApplication, Post } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AmountSanityInterceptor } from './amount-sanity.interceptor';

@Controller()
class EchoController { @Post('save') save(@Body() b) { return { ok: true }; } }

describe('AmountSanityInterceptor', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const mod = await Test.createTestingModule({
      controllers: [EchoController],
      providers: [{ provide: APP_INTERCEPTOR, useClass: AmountSanityInterceptor }],
    }).compile();
    app = mod.createNestApplication();
    await app.init();
  });
  afterAll(async () => { await app.close(); delete process.env.AMOUNT_CHECK; });

  it('default (warn) never blocks', async () => {
    delete process.env.AMOUNT_CHECK;
    await request(app.getHttpServer()).post('/save').send({ ITEM_COST: '-5' }).expect(201);
  });
  describe('enforce', () => {
    beforeAll(() => { process.env.AMOUNT_CHECK = 'enforce'; });
    it('blocks negative amounts, also inside arrays', () =>
      request(app.getHttpServer()).post('/save').send({ GRIDDATA: [{ ITEM_COST: '10' }, { ITEM_COST: '-1' }] }).expect(400));
    it('blocks non-numeric amounts', () => request(app.getHttpServer()).post('/save').send({ TRAN_AMOUNT: 'abc' }).expect(400));
    it('allows normal, empty and comma formatted amounts', async () => {
      await request(app.getHttpServer()).post('/save').send({ ITEM_COST: '1,250.50', TRAN_AMOUNT: 0, APPROX_EXPENDITURE: '', DEPOSIT_AMOUNT: null }).expect(201);
    });
  });
});
