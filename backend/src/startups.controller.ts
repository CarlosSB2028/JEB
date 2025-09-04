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
      console.log('BACK CONTROLLER - Paramètres de requête reçus:', { name, sector, maturity, sort });
      
      const apiUrl = this.configService.get<string>('JEB_API_URL');
      const apiKey = this.configService.get<string>('JEB_API_KEY');
      
      const response = await axios.get(`${apiUrl}/startups`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      
      let startups = response.data as Startup[];
      console.log(`BACK CONTROLLER - Nombre total de startups récupérées: ${startups.length}`);
      
      // Filtrage par nom
      if (name) {
        console.log('BACK CONTROLLER - Filtrage par nom:', name);
        startups = startups.filter(startup => 
          startup.name.toLowerCase().includes(name.toLowerCase())
        );
      }
      
      // Filtrage par secteur
      if (sector) {
        const sectors = sector.split(',');
        console.log('BACK CONTROLLER - Filtrage par secteurs:', sectors);
        startups = startups.filter(startup => 
          startup.sector && sectors.includes(startup.sector)
        );
      }
      
      // Filtrage par niveau de maturité
      if (maturity) {
        const maturityLevels = maturity.split(',');
        console.log('BACK CONTROLLER - Filtrage par niveaux de maturité:', maturityLevels);
        startups = startups.filter(startup => 
          startup.maturity && maturityLevels.includes(startup.maturity)
        );
      }
      
      // Tri par nom
      if (sort) {
        const [field, direction] = sort.split(':');
        if (field === 'name') {
          console.log(`BACK CONTROLLER - Tri par ${field} en ordre ${direction}`);
          startups.sort((a, b) => {
            if (direction === 'desc') {
              return b.name.localeCompare(a.name);
            } else {
              return a.name.localeCompare(b.name);
            }
          });
        }
      }
      
      console.log(`BACK CONTROLLER - Nombre de startups après filtrage: ${startups.length}`);
      if (startups.length > 0 && maturity) {
        console.log('BACK CONTROLLER - Niveaux de maturité des résultats filtrés:', 
          [...new Set(startups.map(s => s.maturity))]);
      }
      
      return startups;
    } catch (error) {
      console.error('BACK CONTROLLER - Erreur:', error);
      return { error: 'Erreur lors de la récupération des startups.' };
    }
  }
}
