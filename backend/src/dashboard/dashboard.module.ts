import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardStatsController } from './dashboard-stats.controller';
import { Startup } from '../entities/startup.entity';
import { Founder } from '../entities/founder.entity';
import { News } from '../entities/news.entity';
import { Event } from '../entities/event.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Startup, Founder, News, Event])],
  controllers: [DashboardStatsController],
})
export class DashboardModule {}
