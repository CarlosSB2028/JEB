import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { InvestorsService } from '../investors/investors.service';
import { InvestorDTO } from '../investors/investor.model';

@Injectable()
export class InvestorMigrationService {
  private readonly logger = new Logger(InvestorMigrationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly investorsService: InvestorsService,
  ) {}

  async migrateInvestors(): Promise<void> {
    console.log('Investor migration started');
    const apiUrl = this.configService.get<string>('JEB_API_URL');
    const apiKey = this.configService.get<string>('JEB_API_KEY');
    try {
      const response = await axios.get(`${apiUrl}/investors`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      const investors = response.data as InvestorDTO[];

      for (const investor of investors) {
        try {
          const existing = await this.investorsService.findOne(investor.id);
          if (existing) {
            await this.investorsService.update(existing.id, investor);
          } else {
            await this.investorsService.create(investor);
          }
        } catch (err) {
          this.logger.error(`Failed to process investor ${investor.id}: ${err.message}`);
        }
      }
      this.logger.log('Investor migration completed');
    } catch (error) {
      this.logger.error('Failed to fetch investors from API', error);
    }
  }
}