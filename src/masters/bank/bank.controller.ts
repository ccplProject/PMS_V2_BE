import { Controller, Get } from '@nestjs/common';
import { BankService } from './bank.service'

@Controller('bank')
export class BankController {
    constructor(private bankService: BankService) { }

    @Get('/allBank')
    getAllBank() {
        return this.bankService.getAllBank();
    }

    @Get('/getAllBudgetPaymentCode')
    getAllBudgetPaymentCode() {
        return this.bankService.getAllBudgetPaymentCode();
    }

    @Get('/getAllBudgetReceiptCode')
    getAllBudgetReceiptCode() {
        return this.bankService.getAllBudgetReceiptCode();
    }

}
