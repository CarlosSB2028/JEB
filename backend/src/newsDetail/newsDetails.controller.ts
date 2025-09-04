// import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
// import { NewsDetailsService } from './newsDetails.service';
// import { NewsDetailDTO } from './newsDetail.model';
// // import { NewsDetailMigrationService } from '../migration/newsDetail.migration.service';

// @Controller('news-details')
// export class NewsDetailsController {
//   constructor(
//     private readonly newsDetailsService: NewsDetailsService,
//     // private readonly newsDetailMigrationService: NewsDetailMigrationService,
//   ) {}

//   @Get()
//   async findAll(): Promise<NewsDetailDTO[]> {
//     return this.newsDetailsService.findAll();
//   }

//   @Get(':id')
//   async findOne(@Param('id') id: number): Promise<NewsDetailDTO | null> {
//     return this.newsDetailsService.findOne(id);
//   }

//   @Post()
//   async create(@Body() data: Partial<NewsDetailDTO>): Promise<NewsDetailDTO | null> {
//     return this.newsDetailsService.create(data);
//   }

//   @Put(':id')
//   async update(@Param('id') id: number, @Body() data: Partial<NewsDetailDTO>): Promise<NewsDetailDTO | null> {
//     return this.newsDetailsService.update(id, data);
//   }

//   @Delete(':id')
//   async delete(@Param('id') id: number): Promise<void> {
//     return this.newsDetailsService.delete(id);
//   }

//   @Post('migrate')
//   async migrate(): Promise<void> {
//     return this.newsDetailMigrationService.migrateNewsDetails();
//   }
// }