import { Controller, Get } from '@nestjs/common';
import axios from 'axios';
import * as dotenv from 'dotenv';
dotenv.config();

@Controller('partners')
export class PartnersController {
  @Get()
  async getPartners() {
    try {
  const response = await axios.get(`${process.env.JEB_API_URL}/partners`, {
        headers: {
          'X-Group-Authorization': process.env.JEB_API_KEY || '',
        },
      });
      return response.data;
    } catch (error) {
      return { error: 'Erreur lors de la récupération des partners.' };
    }
  }
}
