import { MailerService } from "@nestjs-modules/mailer";
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { join } from 'path';
import { Repository } from "typeorm";
import { EMAILMASTER } from '../entity/EMAIL.entity'
import * as bcrypt from 'bcrypt';

var nodemailer = require('nodemailer');
const crypto = require("crypto");
const CryptoJS = require("crypto-js");
@Injectable()
export class MailService {
    constructor(
        @InjectRepository(EMAILMASTER) private readonly mailRepository: Repository<EMAILMASTER>
    ) {

    }


    async addemail(data) {
        // (A) LOAD ENCRYPT LIBRARY


        // (B) SECRET KEY
        var key = "ASECRET";

        // (C) ENCRYPT
        var cipher = CryptoJS.AES.encrypt(data.PASSWORD, key);
        cipher = cipher.toString();
        data.PASSWORD = cipher
        // (D) DECRYPT


        let mail = new EMAILMASTER();
        mail['ROLE_CODE'] = data.ROLE_CODE
        mail['USER_CODE'] = data.USER_CODE
        mail['EMAIL'] = data.EMAIL
        mail['PASSWORD'] = data.PASSWORD

        const add = await this.mailRepository.insert(mail);
        return add;

    }

    async sendMail(name: string, emailfrom: string, emailto: string) {
        // const add = await this.mailRepository.findOne({ where: { EMAIL: emailfrom } });
        // var key = "ASECRET";
        // var decipher = CryptoJS.AES.decrypt(add.PASSWORD, key);
        // decipher = decipher.toString(CryptoJS.enc.Utf8);
        // add.PASSWORD = decipher
        var link = 'http://localhost:4200/auth/login/simple/';

        let transporter = nodemailer.createTransport({
            // service: 'gmail',
            host: "smtp.gmail.com",
            port: 587,
            // secure: true,
            auth: {
                // user: 'sonalinikam8377@gmail.com',
                // pass: 'Sonali@2823'
                // user: 'stats@unishivaji.ac.in',
                // pass: 'shivaji1234#'
            }
        })

        let mailOptions = {
            // from: 'stats@unishivaji.ac.in',
            // from: 'sonalinikam8377@gmail.com',
            to: emailto,
            subject: 'Approval Status',
            html: name,
        };
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log(error);
            } else {
                console.log('mail sent')
            }
        });
        // res.json({ success: 'whatever message you plan on writing' });
    }
}
