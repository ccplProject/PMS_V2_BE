import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { join } from 'path';
import { config } from '../orm.config';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { MailController } from './mail.controller';
import { MailService } from './mail.service';
import { EMAILMASTER } from 'src/entity/EMAIL.entity';

@Module({
    imports: [TypeOrmModule.forRoot(config),
        ConfigModule.forRoot({
          isGlobal: true,
        }),
        TypeOrmModule.forFeature([ EMAILMASTER]),
          MailModule,
        MailerModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: async (config: ConfigService) => ({
            transport: {
              service: "gmail",
              port: 2525,
              secure: true,
              // auth: {
              //   user: "sonalinikam8377@gmail.com",
              //    pass:"28235112"
              // },
            },
            defaults: {
              from: '<sendgrid_from_email_address>'
            },
            template: {
              dir: join(__dirname, './template'),
              adapter: new HandlebarsAdapter(),
              options: {
                strict: true
              },
      
            }
          }),
          inject: [ConfigService]
        })
      
        ],
      
        controllers: [MailController],
        providers: [MailService,
          // MailService
        ],
        exports:[MailService]
})
export class MailModule {

}
