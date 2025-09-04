import { Controller, Get, Query } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

// Définition de l'interface Startup
interface Startup {
  id: number;
  name: string;
  email: string;
  sector?: string;
  maturity?: string;
  legal_status?: string;
  address?: string;
  phone?: string;
}

@Controller('startups')
export class StartupsController {
  constructor(private configService: ConfigService) {}

  @Get()
  async getStartups(
    @Query('name') name?: string,
    @Query('sector') sector?: string,
    @Query('maturity') maturity?: string,
    @Query('sort') sort?: string,
  ) {
    try {
      const apiUrl = this.configService.get<string>('JEB_API_URL');
      const apiKey = this.configService.get<string>('JEB_API_KEY');
      const response = await axios.get(`${apiUrl}/startups`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });

      let startups = response.data as Startup[];

      if (name) {
        startups = startups.filter(startup =>
          startup.name.toLowerCase().includes(name.toLowerCase())
        );
      }

      if (sector) {
        const sectors = sector.split(',');
        startups = startups.filter(startup =>
          startup.sector && sectors.includes(startup.sector)
        );
      }

      if (maturity) {
        const maturityLevels = maturity.split(',');
        startups = startups.filter(startup =>
          startup.maturity && maturityLevels.includes(startup.maturity)
        );
      }

      if (sort) {
        const [field, direction] = sort.split(':');
        if (field === 'name') {
          startups.sort((a, b) => {
            if (direction === 'desc') {
              return b.name.localeCompare(a.name);
            } else {
              return a.name.localeCompare(b.name);
            }
          });
        }
      }
      return startups;
    } catch (error) {
      console.error('BACK CONTROLLER - Erreur:', error);
      return { error: 'Erreur lors de la récupération des startups.' };
    }
  }
}
