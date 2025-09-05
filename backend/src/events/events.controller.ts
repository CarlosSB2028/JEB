import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventDTO } from './event.model';
import { EventMigrationService } from 'src/migration/event.migration.service';

@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly eventMigrationService: EventMigrationService
  ) {}

  @Get()
  async findAll(): Promise<EventDTO[]> {
    return this.eventsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<EventDTO | null> {
    return this.eventsService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<EventDTO>): Promise<EventDTO> {
    return this.eventsService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<EventDTO>): Promise<EventDTO | null> {
    return this.eventsService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.eventsService.delete(id);
  }

  @Post('migrate')
  async migrate() {
    return this.eventMigrationService.migrateEvents();
  }
}