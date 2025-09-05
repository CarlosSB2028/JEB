import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { PartnersService } from '../partners/partners.service';
import { PartnerDTO } from '../partners/partner.model';

@Injectable()
export class PartnerMigrationService {
  private readonly logger = new Logger(PartnerMigrationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly partnersService: PartnersService,
  ) {}

  async migratePartners(): Promise<void> {
    console.log('Partner migration started');
    const apiUrl = this.configService.get<string>('JEB_API_URL');
    const apiKey = this.configService.get<string>('JEB_API_KEY');
    try {
      const response = await axios.get(`${apiUrl}/partners`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      const partners = response.data as PartnerDTO[];

      for (const partner of partners) {
        try {
          const existing = await this.partnersService.findOne(partner.id);
          if (existing) {
            await this.partnersService.update(existing.id, partner);
          } else {
            await this.partnersService.create(partner);
          }
        } catch (err) {
          this.logger.error(`Failed to process partner ${partner.id}: ${err.message}`);
        }
      }
      this.logger.log('Partner migration completed');
    } catch (error) {
      this.logger.error('Failed to fetch partners from API', error);
    }
  }
}