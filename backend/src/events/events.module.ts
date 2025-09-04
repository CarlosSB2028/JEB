import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { Event } from '../entities/event.entity';
import { EventMigrationService } from '../migration/event.migration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Event])],
  providers: [EventsService, EventMigrationService],
  controllers: [EventsController],
  exports: [EventsService, EventMigrationService],
})
export class EventsModule {}