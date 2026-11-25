import { Controller, Get, Param } from '@nestjs/common';
import { BankBranchService } from './bank-branch.service';

@Controller('bank-branch')
export class BankBranchController {
    constructor(private bankBranchService: BankBranchService) { }

    @Get('/allBankBranch/:code')
    getAllBankBranch(@Param('code') code) {
        return this.bankBranchService.getAllBankBranch(code);
    }
}
