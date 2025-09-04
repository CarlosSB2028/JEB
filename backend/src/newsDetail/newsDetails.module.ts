import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewsDetailsService } from './newsDetails.service';
import { NewsDetailsController } from './newsDetails.controller';
import { NewsDetail } from '../entities/newsDetail.entity';

@Module({
  imports: [TypeOrmModule.forFeature([NewsDetail])],
  providers: [NewsDetailsService],
  controllers: [NewsDetailsController],
  exports: [NewsDetailsService],
})
export class NewsDetailsModule {}