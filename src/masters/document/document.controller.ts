import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { DocumentService } from './document.service'

@Controller('document')
export class DocumentController {

    constructor(private documentService: DocumentService) { }

    @Get('/allDocument')
    getAllDocument() {
        return this.documentService.getAllDocument();
    }

    @Get('/DocumentMapping')
    getDocumentMapping() {
        return this.documentService.getDocumentMapping();
    }

    @Post('/insert')
    insert(@Body() data) {
        return this.documentService.insert(data)
    }

    @Post('/update')
    update(@Body() data) {
        return this.documentService.update(data)
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.documentService.edit(CODE)
    }

    @Get('data')
    loadtabledata() {
        return this.documentService.loadtabledata()
    }
  
}
