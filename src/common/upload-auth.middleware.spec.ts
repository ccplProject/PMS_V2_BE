import * as express from 'express';
import * as jwt from 'jsonwebtoken';
import * as request from 'supertest';
import { jwtConstants } from '../auth/constants';
import { uploadAuthMiddleware } from './upload-auth.middleware';

function makeApp() {
  const app = express();
  app.use('/upload', uploadAuthMiddleware);
  app.get('/upload/1/a.pdf', (_q, r) => r.send('FILE'));
  return app;
}
describe('uploadAuthMiddleware', () => {
  const token = jwt.sign({ sub: 5 }, jwtConstants.secret);
  afterEach(() => delete process.env.UPLOAD_AUTH);

  it('warn (default) serves the file without a token', () => request(makeApp()).get('/upload/1/a.pdf').expect(200));
  it('enforce blocks a missing / bad token', async () => {
    process.env.UPLOAD_AUTH = 'enforce';
    await request(makeApp()).get('/upload/1/a.pdf').expect(401);
    await request(makeApp()).get('/upload/1/a.pdf?access_token=garbage').expect(401);
  });
  it('enforce accepts ?access_token= and the Authorization header', async () => {
    process.env.UPLOAD_AUTH = 'enforce';
    await request(makeApp()).get('/upload/1/a.pdf?access_token=' + token).expect(200);
    await request(makeApp()).get('/upload/1/a.pdf').set('Authorization', 'Bearer ' + token).expect(200);
  });
  it('off never checks', () => { process.env.UPLOAD_AUTH = 'off'; return request(makeApp()).get('/upload/1/a.pdf').expect(200); });
});
