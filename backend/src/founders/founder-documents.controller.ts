import { Controller, Get, Post, Delete, Param, UseInterceptors, UploadedFile, Res, ParseIntPipe } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import type { Response } from 'express';
import * as fs from 'fs';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Founder } from '../entities/founder.entity';
import { FounderDocument } from '../entities/founder-document.entity';



@Controller('founder-documents')
export class FounderDocumentsController {
  private uploadsDir = join(process.cwd(), 'uploads');

  constructor(
    @InjectRepository(Founder)
    private readonly foundersRepository: Repository<Founder>,
    @InjectRepository(FounderDocument)
    private readonly founderDocumentsRepository: Repository<FounderDocument>,
  ) {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  @Get(':founderId/download/:documentId')
  async downloadDocument(
    @Param('founderId', ParseIntPipe) founderId: number,
    @Param('documentId') documentId: number,
    @Res() res: Response,
  ) {
    const document = await this.founderDocumentsRepository.findOne({ where: { id: documentId, founder: { id: founderId } } });
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }
    if (!fs.existsSync(document.path)) {
      return res.status(404).json({ error: 'File not found on server' });
    }
    return res.download(document.path, document.name);
  }


  @Get(':founderId')
  async getDocuments(@Param('founderId', ParseIntPipe) founderId: number) {
    const founder = await this.foundersRepository.findOne({ where: { id: founderId } });
    if (!founder) {
      return { error: 'Founder not found' };
    }
    const documents = await this.founderDocumentsRepository.find({ where: { founder: { id: founderId } } });
    return documents;
  }


  @Post(':founderId')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads'),
        filename: (req, file, cb) => {
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          return cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(pdf|png|jpg|jpeg)$/)) {
          return cb(new Error('Only PDF, PNG and JPG files are allowed!'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  )
  async uploadDocument(
    @Param('founderId', ParseIntPipe) founderId: number,
  @UploadedFile() file: any,
  ) {
    const founder = await this.foundersRepository.findOne({ where: { id: founderId } });
    if (!founder) {
      return { error: 'Founder not found' };
    }

    const fileType = file.mimetype.startsWith('image/') ? 'image' : 'pdf';

    const newDocument = this.founderDocumentsRepository.create({
      name: file.originalname,
      type: fileType,
      path: file.path,
      founder: founder,
    });
    await this.founderDocumentsRepository.save(newDocument);
    return { success: true, document: newDocument };
  }


  @Get(':founderId/view/:documentId')
  async viewDocument(
    @Param('founderId', ParseIntPipe) founderId: number,
    @Param('documentId') documentId: number,
    @Res() res: Response,
  ) {
    const document = await this.founderDocumentsRepository.findOne({ where: { id: documentId, founder: { id: founderId } } });
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }
    if (!fs.existsSync(document.path)) {
      if (document.type === 'pdf') {
        return res.redirect('https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
      } else {
        return res.redirect('https://via.placeholder.com/150');
      }
    }
    return res.sendFile(document.path);
  }

  @Delete(':founderId/:documentId')
  async deleteDocument(
    @Param('founderId', ParseIntPipe) founderId: number,
    @Param('documentId') documentId: number,
  ) {
    const document = await this.founderDocumentsRepository.findOne({ where: { id: documentId, founder: { id: founderId } } });
    if (!document) {
      return { error: 'Document not found' };
    }
    if (fs.existsSync(document.path)) {
      fs.unlinkSync(document.path);
    }
    await this.founderDocumentsRepository.remove(document);
    return { success: true };
  }
}
