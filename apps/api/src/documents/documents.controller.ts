import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { User, UserRole } from '../database/entities';
import { DocumentsService } from './documents.service';

interface ExtractRequest {
  title?: string;
  documentType?: string;
  content: string;
}

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get('synthetic')
  listSyntheticDocuments() {
    return this.documentsService.listSyntheticDocuments();
  }

  @Get('synthetic/:id')
  getSyntheticDocument(@Param('id') id: string) {
    return this.documentsService.getSyntheticDocument(Number(id));
  }

  @Roles(UserRole.ADMIN, UserRole.DEMO_USER)
  @Post('extract')
  extract(@Body() body: ExtractRequest, @CurrentUser() user: User) {
    return this.documentsService.extractDocument(body, user.id);
  }
}
