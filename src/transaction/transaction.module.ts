import { Module } from '@nestjs/common';
import { ProposalModule } from './proposal/proposal.module';
import { BudgetHeadModule } from './budget-head/budget-head.module';
import { FundingAgenciesModule } from './funding-agencies/funding-agencies.module';
import { SanctionApprovalModule } from './sanction-approval/sanction-approval.module';
import { PaymentModule } from './payment/payment.module';
import { TravelModule } from './travel/travel.module';
import { ItemPurchaseModule } from './item-purchase/item-purchase.module';
import { FellowModule } from './fellow/fellow.module';
import { ProjectYearModule } from './project-year/project-year.module';

@Module({
  imports: [ProposalModule, SanctionApprovalModule, FundingAgenciesModule, BudgetHeadModule, PaymentModule,
    ItemPurchaseModule, TravelModule,FellowModule, ProjectYearModule]
})
export class TransactionModule { }
