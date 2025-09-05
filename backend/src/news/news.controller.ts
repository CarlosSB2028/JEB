import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { NewsService } from './news.service';
import { NewsDTO } from './news.model';
import { NewsMigrationService } from '../migration/news.migration.service';

@Controller('news')
export class NewsController {
  constructor(
    private readonly newsService: NewsService,
    private readonly newsMigrationService: NewsMigrationService,
  ) {}

  @Get()
  async findAll(): Promise<NewsDTO[]> {
    return this.newsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<NewsDTO | null> {
    return this.newsService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<NewsDTO>): Promise<NewsDTO> {
    return this.newsService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<NewsDTO>): Promise<NewsDTO | null> {
    return this.newsService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.newsService.delete(id);
  }

  @Post('migrate')
  async migrate(): Promise<void> {
    return this.newsMigrationService.migrateNews();
  }
}