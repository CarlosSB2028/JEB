import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { FoundersService } from '../founders/founders.service';
import { FounderDTO } from '../founders/founder.model';
import { StartupDTO } from '../startups/startup.model';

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
    const startups = await axios.get(`${apiUrl}/startups`, {
      headers: {
        'X-Group-Authorization': apiKey || '',
      },
    });
    console.log('[DEBUG] Fetched startups:', startups.data);
    for (const startup of startups.data as StartupDTO[]) {
      try {
        const foundersResponse = await axios.get(`${apiUrl}/startups/${startup.id}/founders`, {
          headers: {
            'X-Group-Authorization': apiKey || '',
          },
        });
        const foundersList = Array.isArray(foundersResponse.data)
          ? foundersResponse.data
          : foundersResponse.data
            ? [foundersResponse.data]
            : [];
        console.log(`[DEBUG] Fetched founders for startup id=${startup.id}:`, foundersList);
    
        // for (const founder of foundersList) {
        //   // Save or update founder in DB
        //   try {
        //     const existingFounder = await this.foundersService.findOne(founder.id);
        //     if (existingFounder) {
        //       await this.foundersService.update(existingFounder.id, founder);
        //     } else {
        //       await this.foundersService.create(founder);
        //     }
        //   } catch (err) {
        //     this.logger.error(`[INNER] Failed to process founder ${founder.name} for startup ${startup.id}: ${err.message}`);
        //   }
        // }
      } catch (err) {
        this.logger.error(`[OUTER] Failed to fetch founders for startup ${startup.id}: ${err.message}`);
      }
    }
  }
}