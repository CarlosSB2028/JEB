import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Startup } from '../entities/startup.entity';
import { Founder } from '../entities/founder.entity';
import { News } from '../entities/news.entity';
import { Event } from '../entities/event.entity';

@Controller('dashboard-stats')
export class DashboardStatsController {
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

  @Get()
  async getDashboardStats() {
    const [startupsCount, foundersCount, newsCount, eventsCount] = await Promise.all([
      this.startupsRepository.count(),
      this.foundersRepository.count(),
      this.newsRepository.count(),
      this.eventsRepository.count()
    ]);

    return {
      startups_count: startupsCount,
      founders_count: foundersCount,
      news_count: newsCount,
      events_count: eventsCount,
      recent_activities: [
        {
          type: 'message',
          title: 'New investor message',
          time: '2 hours ago',
          icon: 'envelope'
        },
        {
          type: 'match',
          title: 'New investor match',
          time: 'Yesterday',
          icon: 'star'
        },
        {
          type: 'event',
          title: 'New upcoming event',
          time: '3 days ago',
          icon: 'calendar'
        }
      ]
    };
  }
}
