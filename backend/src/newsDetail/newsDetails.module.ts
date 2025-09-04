import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewsDetailsService } from './newsDetails.service';
// import { NewsDetailsController } from './newsDetails.controller';
import { NewsDetail } from '../entities/newsDetail.entity';
// import { NewsDetailMigrationService } from '../migration/newsDetail.migration.service';

@Module({
  imports: [TypeOrmModule.forFeature([NewsDetail])],
  providers: [NewsDetailsService],
  exports: [NewsDetailsService],
})
export class NewsDetailsModule {}