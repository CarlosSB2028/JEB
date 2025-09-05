import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../entities/event.entity';
import { EventDTO } from './event.model';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
  ) {}

  async findAll(): Promise<EventDTO[]> {
    const events = await this.eventRepository.find();
    return events.map((event) => new EventDTO(event));
  }

  async findOne(id: number): Promise<EventDTO | null> {
    const event = await this.eventRepository.findOne({ where: { id } });
    return event ? new EventDTO(event) : null;
  }

  async findByID(id: number): Promise<EventDTO | null> {
    const event = await this.eventRepository.findOne({ where: { id } });
    return event ? new EventDTO(event) : null;
  }

  async create(data: Partial<EventDTO>): Promise<EventDTO> {
    const event = this.eventRepository.create(data);
    const savedEvent = await this.eventRepository.save(event);
    return new EventDTO(savedEvent);
  }

  async update(id: number, data: Partial<EventDTO>): Promise<EventDTO | null> {
    await this.eventRepository.update(id, data);
    const updatedEvent = await this.findOne(id);
    return updatedEvent;
  }

  async delete(id: number): Promise<void> {
    const event = await this.eventRepository.findOne({ where: { id } });
    if (!event) {
      throw new Error(`Event with ID ${id} not found`);
    }
    const result = await this.eventRepository.delete(id);
    if (result.affected === 0) {
      throw new Error(`Failed to delete event with ID ${id}`);
    }
  }
}