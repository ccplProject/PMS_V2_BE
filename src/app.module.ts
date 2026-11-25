import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AmountSanityInterceptor } from './common/amount-sanity.interceptor';
import { GlobalAuthGuard } from './auth/global-auth.guard';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from './orm.config';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserDefinationModule } from './utility/user-defination/user-defination.module';
import { AuthModule } from './auth/auth.module'
import { MastersModule } from './masters/masters.module';
import { TransactionModule } from './transaction/transaction.module';
import { MailModule } from './mail/mail.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { notification } from './entity/NOTIFICATION.entity';
// import { MailController } from './mail/mail.controller';
// import { MailService } from './mail.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { join } from 'path';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { EMAILMASTER } from './entity/EMAIL.entity'
import { ProjectReportsModule } from './transaction/project-reports/project-reports.module';
import { TravelModule } from './transaction/travel/travel.module';


@Module({
  imports: [
   
    TypeOrmModule.forRoot(config),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forFeature([notification, EMAILMASTER]),
    MailModule,
    UserDefinationModule,
    AuthModule,
    MastersModule,
    ProjectReportsModule,
    TransactionModule,
    DashboardModule,
    TravelModule,
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (config: ConfigService) => ({
        transport: {
          service: "gmail",
          port: 2525,
          secure: true,
          auth: {
            user: process.env.MAIL_USER || "sonalinikam8377@gmail.com", // OLD: hard-coded
             pass: process.env.MAIL_PASS || "28235112" // OLD: hard-coded
          },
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
    }),

  ],

  controllers: [AppController],
  providers: [AppService,
    // NEW: every route needs a valid JWT unless it is marked @Public(). Disable instantly with AUTH_ENFORCE=false.
    { provide: APP_GUARD, useClass: GlobalAuthGuard },
    // NEW: rejects/logs negative or non-numeric money fields (AMOUNT_CHECK=off|warn|enforce)
    { provide: APP_INTERCEPTOR, useClass: AmountSanityInterceptor },
  ],
})

export class AppModule { }
