import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { StartupsService } from '../startups/startups.service';
import { StartupDTO } from '../startups/startup.model';

@Injectable()
export class StartupMigrationService {
  private readonly logger = new Logger(StartupMigrationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly startupsService: StartupsService,
  ) {}

  async migrateStartups(): Promise<void> {
    console.log('Migration started');
    const apiUrl = this.configService.get<string>('JEB_API_URL');
    const apiKey = this.configService.get<string>('JEB_API_KEY');
    try {
      const response = await axios.get(`${apiUrl}/startups`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      const startups = response.data as StartupDTO[];

      for (const startup of startups) {
        try {
          const existing = await this.startupsService.findByEmail(startup.email);
          if (existing) {
            await this.startupsService.update(existing.id, startup);
          } else {
            await this.startupsService.create(startup);
          }
        } catch (err) {
          this.logger.error(`Failed to process startup ${startup.email}: ${err.message}`);
        }
      }
      this.logger.log('Startup migration completed');
    } catch (error) {
      this.logger.error('Failed to fetch startups from API', error);
    }
  }
}