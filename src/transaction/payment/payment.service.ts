import { uniqueFileId } from '../../common/unique-file-id';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PROJECTPAYMENT } from '../../entity/PROJECTPAYMENT.entity'
import * as fs from 'fs';
import { TRNPMSPROPOSALBUDGETHEADI } from 'src/entity/TRNPMSPROPOSALBUDGETHEADI.entity';
@Injectable()
export class PaymentService {
    constructor(
      @InjectRepository(PROJECTPAYMENT) private readonly PROJECTPAYMENTRepository: Repository<PROJECTPAYMENT>,
      @InjectRepository(TRNPMSPROPOSALBUDGETHEADI) private readonly budgetRepository: Repository<TRNPMSPROPOSALBUDGETHEADI>,
    ) { }

    // NEW (bug fixes, same business result for a normal submit):
    //  - the budget-head status was set to 1 BEFORE the payment existed, and nothing was saved if no valid file came
    //  - the payment row was inserted once per attachment (duplicate DEPOSIT_AMOUNT) inside a non-awaited forEach
    //  Now: files are written first (awaited), ONE payment row is inserted, then the status is set.
    // NEW: PAYMENT_CHECK=enforce (default) | warn | off.  A receipt amount must be > 0 and the total received for the project must not
    // be more than the sanctioned total.
    private async assertPaymentOk(data: any) {
      const mode = process.env.PAYMENT_CHECK || 'enforce';
      if (mode === 'off') { return; }
      const problems: string[] = [];
      const amt = Number(String(data.DEPOSIT_AMOUNT === undefined || data.DEPOSIT_AMOUNT === null ? '' : data.DEPOSIT_AMOUNT).replace(/,/g, ''));
      if (!isFinite(amt) || amt <= 0) {
        problems.push('Deposit amount must be a number greater than zero');
      } else {
        const m = this.PROJECTPAYMENTRepository.manager;
        const sanc = await m.query('select "TOTAL_SANCTION_AMT" t, "SANCTION_YEAR_AMOUNT" y from sanctionamount where "TRAN_NO" = $1', [data.TRAN_NO]);
        const parse = (v: any) => { const n = Number(String(v || '').replace(/,/g, '')); return isFinite(n) ? n : 0; };
        const total = Math.max(0, ...sanc.map((r: any) => parse(r.t))) || sanc.reduce((t: number, r: any) => t + parse(r.y), 0);
        if (total > 0) {
          const prev = await this.PROJECTPAYMENTRepository.find({ where: { TRAN_NO: data.TRAN_NO } });
          const received = prev.reduce((t, r: any) => t + parse(r.DEPOSIT_AMOUNT), 0);
          if (received + amt > total) {
            problems.push('Total received (' + (received + amt) + ') would be more than the sanctioned amount (' + total + ')');
          }
        }
      }
      if (problems.length) {
        console.warn('[PAYMENT_CHECK] TRAN_NO ' + data.TRAN_NO + ': ' + problems.join('; '));
        if (mode === 'enforce') { throw new BadRequestException(problems.join('. ')); }
      }
    }

    async insert(data) {
      if (!data || !data.TRAN_NO) {
        throw new BadRequestException('TRAN_NO is required');
      }
      await this.assertPaymentOk(data);
      let receiptPath: string = null;
      for (const element of (data.RECEIPT_ATTACHMENT || [])) {
        for (const [key, value] of Object.entries(element)) {
          const matches = (value as any).toString().match(/^data:(.+);base64,(.+)$/);
          if (!matches || matches.length !== 3) {
            continue;
          }
          if (!fs.existsSync('upload')) {
            fs.mkdirSync('upload', { recursive: true });
          }
          if (!fs.existsSync(`upload/${data.TRAN_NO}`)) {
            fs.mkdirSync(`upload/${data.TRAN_NO}`, { recursive: true });
          }
          const mimeType = (value as any).toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");
          const file_path: string = `upload/${data.TRAN_NO}/${uniqueFileId()}_receipt.${mimeType[1]}`;
          await fs.promises.writeFile(file_path, Buffer.from(matches[2], 'base64'));
          receiptPath = file_path; // same as before: the last attachment wins
        }
      }

      const payment = new PROJECTPAYMENT();
      payment['TRAN_NO'] = data.TRAN_NO;
      payment['RECEIPT_NO'] = data.RECEIPT_NO;
      payment['RECEIPT_DATE'] = data.RECEIPT_DATE;
      payment['DEPOSIT_AMOUNT'] = data.DEPOSIT_AMOUNT;
      payment['DATE'] = data.DATE;
      payment['STATUS_CODE'] = 0;
      payment['USER_NAME'] = data.USER_NAME;
      payment['DOC_CODE'] = data.DOC_CODE;
      if (receiptPath) {
        payment['RECEIPT_ATTACHMENT'] = receiptPath;
      }
      const inserted = await this.PROJECTPAYMENTRepository.insert(payment);

      await this.budgetRepository.createQueryBuilder("doc")
        .update(TRNPMSPROPOSALBUDGETHEADI)
        .set({ STATUS_CODE: 1 })
        .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
        .execute();
      return inserted;
    }

    // ---- OLD implementation (kept for reference, no longer called) ----
    async insertOld(data) {

      let data1 = await this.budgetRepository.createQueryBuilder("doc")
      .update(TRNPMSPROPOSALBUDGETHEADI)
      .set({
        STATUS_CODE: 1
      })
      .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
      
      .execute();
      // let proposal = new TRNPMSPROPOSALBUDGETHEADI()
      // proposal['STATUS_CODE'] = 1
     

      // let updateProposal = await this.budgetRepository.update(data.TRAN_NO, proposal)
        let payment = new PROJECTPAYMENT()

        payment['TRAN_NO'] = data.TRAN_NO
        payment['RECEIPT_NO'] = data.RECEIPT_NO
        payment['RECEIPT_DATE'] = data.RECEIPT_DATE
        payment['DEPOSIT_AMOUNT'] = data.DEPOSIT_AMOUNT
        payment['DATE'] = data.DATE
        payment['STATUS_CODE'] = 0
        payment['USER_NAME'] = data.USER_NAME
        payment['DOC_CODE'] = data.DOC_CODE

        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.RECEIPT_ATTACHMENT).map(async (element) => {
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
      
              response.type = matches[1];
      
              response.data = Buffer.from(matches[2], 'base64');
              // const ext = mime.extension(response.type);
      
              // base64 encoded data doesn't contain commas
              let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");
      
              const buffer = Buffer.from(matches[2]);
              const file_size = (buffer.length / 1e+6).toString();
              const file_name = uniqueFileId();
              const file_path: string = `upload/${data.TRAN_NO}/${file_name}_receipt.${mimeType[1]}`;
              fs.writeFile(file_path, response.data, 'base64', function (err) {
                if (err) throw err
              })
      
              payment['RECEIPT_ATTACHMENT'] = file_path
              let insert = await this.PROJECTPAYMENTRepository.insert(payment)
            }
          }));

   
    }


    async getPayment(TRAN_NO): Promise<PROJECTPAYMENT[]> {
        return await this.PROJECTPAYMENTRepository.find({ where: TRAN_NO })
    }
}
