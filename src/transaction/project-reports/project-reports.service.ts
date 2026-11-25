import { uniqueFileId } from '../../common/unique-file-id';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PROGRESSREPORTSIXMONTH } from '../../entity/PROGRESSREPORTSIXMONTH.entity'
import { PROGRESSREPORTYEARLY } from '../../entity/PROGRESSREPORTYEARLY.entity'
import { PROGRESSREPORTYEARLYATTACH } from '../../entity/PROGRESSREPORTYEARLYATTACH.entity'
import { PROGRESSREPORTMIDTERMATTACH } from '../../entity/PROGRESSREPORTMIDTERMATTACH.entity'
import { PROGRESSREPORTMIDTERM } from '../../entity/PROGRESSREPORTMIDTERM.entity'
import { PROGRESSREPORTFINALATTACH } from '../../entity/PROGRESSREPORTFINALATTACH.entity'
import { PROGRESSREPORTFINAL } from '../../entity/PROGRESSREPORTFINAL.entity'
import * as fs from 'fs';
@Injectable()
export class ProjectReportsService {
    constructor(
        @InjectRepository(PROGRESSREPORTSIXMONTH) private readonly sixMonthRepository: Repository<PROGRESSREPORTSIXMONTH>,
        @InjectRepository(PROGRESSREPORTYEARLY) private readonly yearlyRepository: Repository<PROGRESSREPORTYEARLY>,
        @InjectRepository(PROGRESSREPORTFINALATTACH) private readonly finalAttachRepository: Repository<PROGRESSREPORTFINALATTACH>,
        @InjectRepository(PROGRESSREPORTFINAL) private readonly finalRepository: Repository<PROGRESSREPORTFINAL>,
        @InjectRepository(PROGRESSREPORTMIDTERM) private readonly midTermRepository: Repository<PROGRESSREPORTMIDTERM>,
        @InjectRepository(PROGRESSREPORTMIDTERMATTACH) private readonly midTermAttachRepository: Repository<PROGRESSREPORTMIDTERMATTACH>,
        @InjectRepository(PROGRESSREPORTYEARLYATTACH) private readonly yearlyReportAttachRepository: Repository<PROGRESSREPORTYEARLYATTACH>,
    ) { }
    //six month report
    async insertSixMonthReport(data) {
        let report = new PROGRESSREPORTSIXMONTH()
        report['TRAN_NO'] = data.TRAN_NO
        report['FUNDING_AGENCY_STATUS'] = 0
        report['STATUS_CODE'] = 0
        report['USER_NAME'] = data.USER
        let result = await this.sixMonthRepository.save(report)

        if (result) {
            let code = result.CODE;
            //Image upload in upload folder
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.File).map(async (element) => {
                for (const [key, value] of Object.entries(element)) {

                    let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                    let response: any = {};
                    if (!matches || matches.length !== 3) {
                        return null;
                    }

                    if (!fs.existsSync('upload')) {
                        fs.mkdirSync('upload', { recursive: true });
                    }
                    if (!fs.existsSync(`upload/${result.TRAN_NO}`)) {
                        fs.mkdirSync(`upload/${result.TRAN_NO}`, { recursive: true });
                    }

                    response.type = matches[1];

                    response.data = Buffer.from(matches[2], 'base64');
                    // const ext = mime.extension(response.type);

                    // base64 encoded data doesn't contain commas
                    let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                    const buffer = Buffer.from(matches[2]);
                    const file_size = (buffer.length / 1e+6).toString();
                    const file_name = uniqueFileId();
                    const file_path: string = `upload/${result.TRAN_NO}/${result.TRAN_NO}_${result.CODE}_SixMonthreport.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })

                    //update file path
                    let result1 = await this.sixMonthRepository.update(result.CODE, { 'PROGRESS_REPORT_PATH': file_path });

                }
            }));
        }
    }
    //yearly progress reports
    async insertYearlyReport(data) {
        let report = new PROGRESSREPORTYEARLY();
        report['TRAN_NO'] = data.TRAN_NO
        report['FINANCIAL_YEAR'] = data.FINANCIAL_YEAR
        report['FUNDING_AGENCY_STATUS'] = 0
        report['STATUS_CODE'] = 0
        report['USER_NAME'] = data.USER
        let result = await this.yearlyRepository.save(report)
        let srno: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.Document).map(async element => {
            for (const [key, value] of Object.entries(element)) {
                let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                let response: any = {};
                if (!matches || matches.length !== 3) {
                    return null;
                }
                if (!fs.existsSync('upload')) {
                    fs.mkdirSync('upload', { recursive: true });
                }
                if (!fs.existsSync(`upload/${data.TRAN_NO}`)) {
                    fs.mkdirSync(`upload/${data.TRAN_NO}`, { recursive: true });
                }
                srno = srno + 1
                response.type = matches[1];

                response.data = Buffer.from(matches[2], 'base64');
                // const ext = mime.extension(response.type);

                // base64 encoded data doesn't contain commas
                let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                const buffer = Buffer.from(matches[2]);
                const file_size = (buffer.length / 1e+6).toString();
                const file_name = uniqueFileId();
                const file_path: string = `upload/${data.TRAN_NO}/${data.TRAN_NO}_${result.CODE}_${srno}_YearlyReport.${mimeType[1]}`;
                fs.writeFile(file_path, response.data, 'base64', function (err) {
                    if (err) throw err
                })
                let document = new PROGRESSREPORTYEARLYATTACH()
                document['TRAN_NO'] = data.TRAN_NO
                document['ID'] = result.CODE
                document['DOC_CODE'] = Number(key)
                document['ATTACH_PATH'] = file_path
                document['STATUS_CODE'] = 0
                document['USER_NAME'] = data.USER
                const doc = await this.yearlyReportAttachRepository.insert(document)
            }
        }));

        return data;

    }
    //mid term progress reports
    async insertMidTermReport(data) {
        let report = new PROGRESSREPORTMIDTERM();
        report['TRAN_NO'] = data.TRAN_NO
        report['FINANCIAL_YEAR'] = data.FINANCIAL_YEAR
        report['FUNDING_AGENCY_STATUS'] = 0
        report['STATUS_CODE'] = 0
        report['USER_NAME'] = data.USER
        let result = await this.midTermRepository.save(report)
        let srno: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.Document).map(async element => {
            for (const [key, value] of Object.entries(element)) {
                let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                let response: any = {};
                if (!matches || matches.length !== 3) {
                    return null;
                }
                if (!fs.existsSync('upload')) {
                    fs.mkdirSync('upload', { recursive: true });
                }
                if (!fs.existsSync(`upload/${data.TRAN_NO}`)) {
                    fs.mkdirSync(`upload/${data.TRAN_NO}`, { recursive: true });
                }
                srno = srno + 1
                response.type = matches[1];

                response.data = Buffer.from(matches[2], 'base64');
                // const ext = mime.extension(response.type);

                // base64 encoded data doesn't contain commas
                let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                const buffer = Buffer.from(matches[2]);
                const file_size = (buffer.length / 1e+6).toString();
                const file_name = uniqueFileId();
                const file_path: string = `upload/${data.TRAN_NO}/${data.TRAN_NO}_${result.CODE}_${srno}_MidTermReport.${mimeType[1]}`;
                fs.writeFile(file_path, response.data, 'base64', function (err) {
                    if (err) throw err
                })
                let document = new PROGRESSREPORTMIDTERMATTACH()
                document['TRAN_NO'] = data.TRAN_NO
                document['ID'] = result.CODE
                document['DOC_CODE'] = Number(key)
                document['ATTACH_PATH'] = file_path
                document['STATUS_CODE'] = 0
                document['USER_NAME'] = data.USER
                const doc = await this.midTermAttachRepository.insert(document)
            }
        }));

        return data;

    }
    //project completion final reports
    async insertFinalReport(data) {
        let report = new PROGRESSREPORTFINAL();
        report['TRAN_NO'] = data.TRAN_NO
        report['FINANCIAL_YEAR'] = data.FINANCIAL_YEAR
        report['FUNDING_AGENCY_STATUS'] = 0
        report['STATUS_CODE'] = 0
        report['USER_NAME'] = data.USER
        let result = await this.finalRepository.save(report)
        let srno: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.Document).map(async element => {
            for (const [key, value] of Object.entries(element)) {
                let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                let response: any = {};
                if (!matches || matches.length !== 3) {
                    return null;
                }
                if (!fs.existsSync('upload')) {
                    fs.mkdirSync('upload', { recursive: true });
                }
                if (!fs.existsSync(`upload/${data.TRAN_NO}`)) {
                    fs.mkdirSync(`upload/${data.TRAN_NO}`, { recursive: true });
                }
                srno = srno + 1
                response.type = matches[1];

                response.data = Buffer.from(matches[2], 'base64');
                // const ext = mime.extension(response.type);

                // base64 encoded data doesn't contain commas
                let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                const buffer = Buffer.from(matches[2]);
                const file_size = (buffer.length / 1e+6).toString();
                const file_name = uniqueFileId();
                const file_path: string = `upload/${data.TRAN_NO}/${data.TRAN_NO}_${result.CODE}_${srno}_FinalReport.${mimeType[1]}`;
                fs.writeFile(file_path, response.data, 'base64', function (err) {
                    if (err) throw err
                })
                let document = new PROGRESSREPORTFINALATTACH()
                document['TRAN_NO'] = data.TRAN_NO
                document['ID'] = result.CODE
                document['DOC_CODE'] = Number(key)
                document['ATTACH_PATH'] = file_path
                document['STATUS_CODE'] = 0
                document['USER_NAME'] = data.USER
                const doc = await this.finalAttachRepository.insert(document)
            }
        }));

        return data;

    }
}
