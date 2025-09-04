import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { EventsService } from '../events/events.service';
import { EventDTO } from '../events/event.model';

@Injectable()
export class EventMigrationService {
  private readonly logger = new Logger(EventMigrationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly eventsService: EventsService,
  ) {}

  async migrateEvents(): Promise<void> {
    console.log('Event migration started');
    const apiUrl = this.configService.get<string>('JEB_API_URL');
    const apiKey = this.configService.get<string>('JEB_API_KEY');
    try {
      const response = await axios.get(`${apiUrl}/events`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      const events = response.data as EventDTO[];

      for (const event of events) {
        try {
          const existing = await this.eventsService.findByID(event.id);
          if (existing) {
            await this.eventsService.update(existing.id, event);
          } else {
            await this.eventsService.create(event);
          }
        } catch (err) {
          this.logger.error(`Failed to process event ${event.id}: ${err.message}`);
        }
      }
      this.logger.log('Event migration completed');
    } catch (error) {
      this.logger.error('Failed to fetch events from API', error);
    }
  }
}