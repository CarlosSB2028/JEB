import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { FoundersService } from '../founders/founders.service';
import { FounderDTO } from '../founders/founder.model';

@Injectable()
export class FounderMigrationService {
  private readonly logger = new Logger(FounderMigrationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly foundersService: FoundersService,
  ) {}

  async migrateFounders(): Promise<void> {
    console.log('Founder migration started');
    const apiUrl = this.configService.get<string>('JEB_API_URL');
    const apiKey = this.configService.get<string>('JEB_API_KEY');
    try {
      const response = await axios.get(`${apiUrl}/founders`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      const founders = response.data as FounderDTO[];

      for (const founder of founders) {
        try {
          const existing = await this.foundersService.findByName(founder.name);
          if (existing) {
            await this.foundersService.update(existing.id, founder);
          } else {
            await this.foundersService.create(founder);
          }
        } catch (err) {
          this.logger.error(`Failed to process founder ${founder.id}: ${err.message}`);
        }
      }
      this.logger.log('Founder migration completed');
    } catch (error) {
      this.logger.error('Failed to fetch founders from API', error);
    }
  }
}