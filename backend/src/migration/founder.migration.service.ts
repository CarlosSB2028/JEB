import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { FoundersService } from '../founders/founders.service';
import { Startup } from 'src/entities/startup.entity';

export interface LocalFounder {
  id: number;
  name: string;
  startup_id?: number;
}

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
  founders: LocalFounder[];
}

@Injectable()
export class FounderMigrationService {
  private readonly logger = new Logger(FounderMigrationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly foundersService: FoundersService,
  ) {}

  private sleep(ms: number) {
    return new Promise((res) => setTimeout(res, ms));
  }

  private async getWithRetry<T>(url: string, headers: Record<string, string>, attempts = 3): Promise<T> {
    let lastErr: any;
    for (let i = 0; i < attempts; i++) {
      try {
        const resp = await axios.get<T>(url, { headers, timeout: 15000 });
        return resp.data;
      } catch (e) {
        const err: any = e;
        const status = err?.response?.status;
        const retriable =
          !status || (status >= 500 && status < 600) || err.code === 'ECONNABORTED' || err.code === 'ECONNRESET';
        lastErr = err;
        if (!retriable || i === attempts - 1)
          break;
        await this.sleep(300 * (i + 1));
      }
    }
    throw lastErr;
  }

  async migrateFounders(): Promise<void> {
    this.logger.log('Founder migration started');

    const apiUrl = this.configService.get<string>('JEB_API_URL')!;
    const apiKey = this.configService.get<string>('JEB_API_KEY')!;
    const headers = { 'X-Group-Authorization': apiKey };

    const startupsResp = await axios.get(`${apiUrl}/startups`, { headers, timeout: 15000 });
    const startups = (Array.isArray(startupsResp.data) ? startupsResp.data : []) as Startup[];

    for (const startup of startups) {
      try {
        const entity = await this.getWithRetry<LocalStartup>(`${apiUrl}/startups/${startup.id}`, headers);
        const foundersList = Array.isArray(entity?.founders) ? entity.founders : [];

        const mapByName = new Map<string, LocalFounder>();
        for (const raw of foundersList) {
          const name = typeof raw?.name === 'string' ? raw.name.trim() : '';
          if (!name) continue;
          const key = name.toLowerCase();
          if (!mapByName.has(key)) mapByName.set(key, { ...raw, name });
        }
        const uniqueFounders = Array.from(mapByName.values());

        for (const f of uniqueFounders) {
          try {
            const startup_id = f.startup_id ?? startup.id;
            const existing = await this.foundersService.findByName(f.name);

            if (!existing) {
              try {
                await this.foundersService.create({ name: f.name, startup_id });
                this.logger.log(`Created founder '${f.name}' and linked to startup ${startup_id}`);
              } catch (err: any) {
                const raw = err?.response?.data ? JSON.stringify(err.response.data) : (err?.message ?? String(err));
                if (String(raw).includes('UNIQUE constraint failed: founder_startup.founder_id, founder_startup.startup_id')) {
                  this.logger.log(`(skip) Already linked on create for '${f.name}' → startup ${startup_id}`);
                } else {
                  this.logger.error(`[INNER] Failed to create/link founder ${f?.name || 'unknown'} for startup ${startup.id}: ${raw}`);
                }
              }
            } else {
              try {
                await this.foundersService.update(existing.id, { startup_id });
                this.logger.log(`Linked founder '${f.name}' to startup ${startup_id}`);
              } catch (err: any) {
                const raw = err?.response?.data ? JSON.stringify(err.response.data) : (err?.message ?? String(err));
                if (String(raw).includes('UNIQUE constraint failed: founder_startup.founder_id, founder_startup.startup_id')) {
                  this.logger.log(`(skip) Founder '${f.name}' already linked to startup ${startup_id}`);
                } else {
                  this.logger.error(`[INNER] Failed to link founder ${f?.name || 'unknown'} for startup ${startup.id}: ${raw}`);
                }
              }
            }
          } catch (err: any) {
            const msg = err?.response?.data ? JSON.stringify(err.response.data) : err?.message ?? String(err);
            this.logger.error(`[INNER] Failed to process founder ${f?.name || 'unknown'} for startup ${startup.id}: ${msg}`);
          }
        }
      } catch (err: any) {
        const msg = err?.response?.data ? JSON.stringify(err.response.data) : err?.message ?? String(err);
        this.logger.error(`[OUTER] Failed to fetch founders for startup ${startup.id}: ${msg}`);
      }

      await this.sleep(100); // léger throttle entre startups
    }
  }
}