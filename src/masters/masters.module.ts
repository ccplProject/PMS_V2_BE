import { Module } from '@nestjs/common';
import { DepartmentModule } from './department/department.module';
import { FundingAgencyModule } from './funding-agency/funding-agency.module';
import { SchemeModule } from './scheme/scheme.module';
import { ItemHeadModule } from './item-head/item-head.module';
import { ItemSubHeadModule } from './item-sub-head/item-sub-head.module';
import { DocumentModule } from './document/document.module';
import { TravelPurposeModule } from './travel-purpose/travel-purpose.module';
import { TravelModesModule } from './travel-modes/travel-modes.module';
import { PurchaseModesModule } from './purchase-modes/purchase-modes.module';
import { BankModule } from './bank/bank.module';
import { BankBranchModule } from './bank-branch/bank-branch.module';
import { AllowanceModule } from './allowance/allowance.module';
import { RoleMasterModule } from './role-master/role-master.module';
import { FellowAllowanceModule } from './fellow-allowance/fellow-allowance.module';
import { MastDocumentFlowMasterModule } from './mast-document-flow-master/mast-document-flow-master.module';
import { TranTypeMasterModule } from './tran-type-master/tran-type-master.module';
import { PageMappingModule } from './page-mapping/page-mapping.module';

@Module({
  imports: [
    DepartmentModule,
    FundingAgencyModule,
    SchemeModule,
    ItemHeadModule,
    ItemSubHeadModule,
    DocumentModule,
    TravelPurposeModule,
    TravelModesModule,
    PurchaseModesModule,
    BankModule,
    BankBranchModule,
    AllowanceModule,
    RoleMasterModule,
    FellowAllowanceModule,
    MastDocumentFlowMasterModule,
    TranTypeMasterModule,
    PageMappingModule
  ]
})
export class MastersModule { }
