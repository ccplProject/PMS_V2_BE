import { NestFactory } from '@nestjs/core';
import { join } from 'path';
import { AppModule } from './app.module';
import { uploadAuthMiddleware } from './common/upload-auth.middleware';
import { NestExpressApplication } from '@nestjs/platform-express';
import { urlencoded, json } from 'express';
import * as bodyParser from 'body-parser';

// NEW: many services do fire-and-forget work (forEach(async...), fs.writeFile callbacks that 'throw').
// In Node >= 15 one failure there killed the whole server. Now it is logged and the server keeps running.
process.on('unhandledRejection', (reason) => console.error('[unhandledRejection]', reason));
process.on('uncaughtException', (err) => console.error('[uncaughtException]', err));

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { cors: true });
  // NEW: token check for uploaded documents (UPLOAD_AUTH=off|warn|enforce, default warn = log only)
  app.use('/upload', uploadAuthMiddleware);
  app.useStaticAssets(join(__dirname, '..', 'upload'), {
    prefix: '/upload/',
  });
  console.log('PATH',join(__dirname, '..', 'upload'));
  app.use(bodyParser.json({limit: '50mb'}));
  app.use(bodyParser.urlencoded({limit: '50mb', extended: true}));
  app.enableCors({
    allowedHeaders:"*",
    // OLD: origin: "*"
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",").map(x => x.trim()) : "*"
  });
  await app.listen(Number(process.env.PORT) || 8081);   // NEW: PORT can be overridden (default unchanged)

}
bootstrap();
