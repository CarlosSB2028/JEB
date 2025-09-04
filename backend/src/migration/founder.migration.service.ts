import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { FoundersService } from '../founders/founders.service';
import { FounderDTO } from '../founders/founder.model';
import { StartupDTO } from '../startups/startup.model';
import { Startup } from 'src/entities/startup.entity';
import { Founder } from 'src/entities/founder.entity';

export interface LocalStartup {
  id: number;
  name: string;
  legal_status: string;
  address: string;
  email: string;
  phone: string;
  created_at: string;
  description: string;
  website_url: string;
  social_media_url: string;
  project_status: string;
  needs: string;
  sector: string;
  maturity: string;
  founders: Founder[];
}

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
    for (const startup of startups.data as Startup[]) {
      try {

        const founders_data = await axios.get(`${apiUrl}/startups/${startup.id}`, {
          headers: {
            'X-Group-Authorization': apiKey || '',
          },
        });
        console.log(`[DEBUG] Fetched founders data for startup id=${startup.id}:`, founders_data.data);

        const founders_entity = founders_data.data as LocalStartup;
        const foundersList = Array.isArray(founders_entity?.founders)
          ? founders_entity.founders
          : [];
        console.log(`[DEBUG] Founders array for startup id=${startup.id}:`, foundersList);

        // Only process the founders list. For each founder we try to find an existing
        // record by name (safer across different id spaces) and update it, otherwise create.
        for (const f of foundersList) {
          try {
            // f may come from external API and contain an `id` and `name` fields.
            // Use findByName to determine if we already have the founder in local DB.
            const existing = await this.foundersService.findByName(f.name);
            const payload = { name: f.name, startupId: startup.id } as any;

            if (existing) {
              // update existing founder (founder id comes from local DB)
              await this.foundersService.update(existing.id, payload);
              this.logger.log(`Updated founder '${f.name}' for startup ${startup.id}`);
            } else {
              // create new founder
              await this.foundersService.create(payload);
              this.logger.log(`Created founder '${f.name}' for startup ${startup.id}`);
            }
          } catch (err) {
            this.logger.error(`[INNER] Failed to process founder ${f?.name || 'unknown'} for startup ${startup.id}: ${err.message}`);
          }
        }
      } catch (err) {
        this.logger.error(`[OUTER] Failed to fetch founders for startup ${startup.id}: ${err.message}`);
      }
    }
  }
}