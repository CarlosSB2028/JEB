import { Controller, Get, Post, Delete, Param, UseInterceptors, UploadedFile, Res, ParseIntPipe } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import type { Response } from 'express';
import * as fs from 'fs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Founder } from '../entities/founder.entity';

interface Document {
  id: string;
  name: string;
  type: string;
  path: string;
  uploadDate: Date;
}

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer: Buffer;
}

@Controller('founder-documents')
export class FounderDocumentsController {
  private documents: Map<number, Document[]> = new Map();
  private uploadsDir = join(process.cwd(), 'uploads');

  constructor(
    @InjectRepository(Founder)
    private readonly foundersRepository: Repository<Founder>,
  ) {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  @Get(':founderId')
  async getDocuments(@Param('founderId', ParseIntPipe) founderId: number) {
    if (founderId !== 0) {
      const founder = await this.foundersRepository.findOne({ where: { id: founderId } });
      if (!founder) {
        return { error: 'Founder not found' };
      }
    }

    return this.documents.get(founderId) || this.documents.get(0) || [];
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
    @UploadedFile() file: MulterFile,
  ) {
    if (founderId !== 0) {
      const founder = await this.foundersRepository.findOne({ where: { id: founderId } });
      if (!founder) {
        return { error: 'Founder not found' };
      }
    }

    const fileType = file.mimetype.startsWith('image/') ? 'image' : 'pdf';

    const newDocument: Document = {
      id: Date.now().toString(),
      name: file.originalname,
      type: fileType,
      path: file.path,
      uploadDate: new Date(),
    };

    if (!this.documents.has(founderId)) {
      this.documents.set(founderId, []);
    }
    const founderDocs = this.documents.get(founderId);
    if (founderDocs) {
      founderDocs.push(newDocument);
    }

    return { success: true, document: newDocument };
  }

  @Get(':founderId/view/:documentId')
  async viewDocument(
    @Param('founderId', ParseIntPipe) founderId: number,
    @Param('documentId') documentId: string,
    @Res() res: Response,
  ) {
    const founderDocs = this.documents.get(founderId) || this.documents.get(0) || [];

    const document = founderDocs.find((doc) => doc.id === documentId);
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
    @Param('documentId') documentId: string,
  ) {
    const founderDocs = this.documents.get(founderId) || this.documents.get(0) || [];

    const documentIndex = founderDocs.findIndex((doc) => doc.id === documentId);
    if (documentIndex === -1) {
      return { error: 'Document not found' };
    }

    const document = founderDocs[documentIndex];
    if (founderId !== 0 && fs.existsSync(document.path)) {
      fs.unlinkSync(document.path);
    }

    founderDocs.splice(documentIndex, 1);

    return { success: true };
  }
}
