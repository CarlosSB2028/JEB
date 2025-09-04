import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventDTO } from './event.model';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  async findAll(): Promise<EventDTO[]> {
    return this.eventsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<EventDTO> {
    return this.eventsService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<EventDTO>): Promise<EventDTO> {
    return this.eventsService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<EventDTO>): Promise<EventDTO> {
    return this.eventsService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.eventsService.delete(id);
  }
}