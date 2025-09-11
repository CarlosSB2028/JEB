import { Controller, Get, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Startup } from '../entities/startup.entity';
import { Founder } from '../entities/founder.entity';
import { News } from '../entities/news.entity';
import { Event } from '../entities/event.entity';

@Controller('founders')
export class FounderStatsController {
  constructor(
    @InjectRepository(Startup)
    private startupsRepository: Repository<Startup>,
    @InjectRepository(Founder)
    private foundersRepository: Repository<Founder>,
    @InjectRepository(News)
    private newsRepository: Repository<News>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
  ) {}

  @Get(':id/stats')
  async getFounderStats(@Param('id') founderId: number) {
    const startupsCount = await this.startupsRepository.count();
    const foundersCount = await this.foundersRepository.count();
    const newsCount = await this.newsRepository.count();
    const eventsCount = await this.eventsRepository.count();

    return {
      startups_count: startupsCount,
      founders_count: foundersCount,
      news_count: newsCount,
      events_count: eventsCount
    };
  }
}
