import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FoundersService } from './founders.service';
import { FoundersController } from './founders.controller';
import { FounderStatsController } from './founders.stats.controller';
import { FounderOpportunitiesController } from './founders.opportunities.controller';
import { FounderProfilesController } from './founder-profiles.controller';
import { FounderDocumentsController } from './founder-documents.controller';
import { Founder } from '../entities/founder.entity';
import { FounderDocument } from '../entities/founder-document.entity';
import { Startup } from '../entities/startup.entity';
import { News } from '../entities/news.entity';
import { Event } from '../entities/event.entity';
import { FounderMigrationService } from '../migration/founder.migration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Founder, FounderDocument, Startup, News, Event])],
  providers: [FoundersService, FounderMigrationService],
  controllers: [
    FoundersController,
    FounderStatsController,
    FounderOpportunitiesController,
    FounderProfilesController,
    FounderDocumentsController
  ],
  exports: [FoundersService, FounderMigrationService],
})
export class FoundersModule {}