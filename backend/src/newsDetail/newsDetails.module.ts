import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewsDetailsService } from './newsDetails.service';
import { NewsDetail } from '../entities/newsDetail.entity';

@Module({
  imports: [TypeOrmModule.forFeature([NewsDetail])],
  providers: [NewsDetailsService],
  exports: [NewsDetailsService],
})
export class NewsDetailsModule {}