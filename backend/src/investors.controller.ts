import { Controller, Get } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

@Controller('investors')
export class APIInvestorsController {
  constructor(private configService: ConfigService) {}
  @Get()
  async getInvestors() {
    try {
      const apiUrl = this.configService.get<string>('JEB_API_URL');
      const apiKey = this.configService.get<string>('JEB_API_KEY');
      const response = await axios.get(`${apiUrl}/investors`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      return response.data;
    } catch (error) {
      return { error: 'Erreur lors de la récupération des investisseurs.' };
    }
  }
}
