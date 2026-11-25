import { Controller, Post, Request, Query, Body } from '@nestjs/common';
import { MailService } from './mail.service';
// import * as md5 from 'apache-md5';

@Controller('mail')
export class MailController {
    constructor(private readonly mailService: MailService) { }

    @Post('insert')
    async addProposal(@Request() request, @Body() data) {
        return this.mailService.addemail(data);
    }

    @Post('send')
    async sendEmail(@Body('name') name: string, @Body('emailfrom') emailfrom: string, @Body('emailto') emailto: string) {
        if (true) {
            var currentDate = new Date();
            var link = 'http://localhost:4200/auth/login/simple/';
            return await this.mailService.sendMail( name, emailfrom, emailto);

        }
    }
}
