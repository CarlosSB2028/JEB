import { Controller, Get, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Founder } from '../entities/founder.entity';
import { Startup } from '../entities/startup.entity';

interface StartupData {
  id: number;
  name: string;
  email: string;
  legal_status?: string;
  address?: string;
  phone?: string;
  sector?: string;
  maturity?: string;
}

@Controller('founder-profiles')
export class FounderProfilesController {
  constructor(
    @InjectRepository(Founder)
    private readonly founderRepository: Repository<Founder>,
    @InjectRepository(Startup)
    private readonly startupRepository: Repository<Startup>,
  ) {}

  @Get(':id')
  async getFounderProfile(@Param('id') founderId: number) {
    const founder = await this.founderRepository.findOne({
      where: { id: founderId },
      relations: ['startups'],
    });

    if (!founder) {
      return { error: 'Founder not found' };
    }

    let startupData: StartupData | null = null;
    if (founder.startups && founder.startups.length > 0) {
      const startup_id = founder.startups[0].id;
      const startup = await this.startupRepository.findOne({
        where: { id: startup_id }
      });

      if (startup) {
        startupData = {
          id: startup.id,
          name: startup.name,
          email: startup.email,
          legal_status: startup.legal_status,
          address: startup.address,
          phone: startup.phone,
          sector: startup.sector,
          maturity: startup.maturity
        };
      }
    }

    return {
      founder: {
        id: founder.id,
        name: founder.name,
        startup_id: founder.startups && founder.startups.length > 0 ? founder.startups[0].id : null
      },
      startup: startupData
    };
  }
}
