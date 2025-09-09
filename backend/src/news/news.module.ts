import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewsService } from './news.service';
import { NewsController } from './news.controller';
import { News } from '../entities/news.entity';
import { NewsDetail } from '../entities/newsDetail.entity';
import { NewsMigrationService } from '../migration/news.migration.service';
import { NewsDetailsModule } from '../newsDetail/newsDetails.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([News, NewsDetail]),
    NewsDetailsModule,
  ],
  providers: [NewsService, NewsMigrationService],
  controllers: [NewsController],
  exports: [NewsService, NewsMigrationService],
})
export class NewsModule {}