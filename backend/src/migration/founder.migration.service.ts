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
        const smth = founders_entity.founders || [];
        console.log(`[DEBUG] Founders array for startup id=${startup.id}:`, smth);
        // console.log(`[DEBUG] Founders for startup id=${startup.id}:`, founders_entity);
        
        // console.log(`[DEBUG] Current founders in startup entity for id=${startup.id}:`, vari);

        // const foundersList = founders_data.data || [];
        // console.log(`[DEBUG] data before:`, startups.data);
        // console.log(`[DEBUG] data:`, startup);
        // console.log(`[DEBUG] Fetched founders for startup id=${startup.id}:`, foundersList);
    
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