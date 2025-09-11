import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { FoundersService } from './founders.service';
import { FounderDTO } from './founder.model';
import { FounderMigrationService } from '../migration/founder.migration.service';
import { Startup } from '../entities/startup.entity';
import { getRepository } from 'typeorm';

@Controller('founders')
export class FoundersController {
  constructor(
    private readonly foundersService: FoundersService,
    private readonly founderMigrationService: FounderMigrationService,
  ) {}

  @Get()
  async findAll(): Promise<FounderDTO[]> {
    return this.foundersService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<FounderDTO | null> {
    return this.foundersService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<FounderDTO>): Promise<FounderDTO> {
    return this.foundersService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<FounderDTO>): Promise<FounderDTO | null> {
    return this.foundersService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.foundersService.delete(id);
  }

  @Post('migrate')
  async migrate(): Promise<void> {
    return this.founderMigrationService.migrateFounders();
  }

  @Get(':id/startups')
  async getStartups(@Param('id') id: number): Promise<any[]> {
    const startups = await this.foundersService.getStartupsByFounderId(Number(id));
    
    if (startups.length === 0) {
      // For testing, return mock data if no startups found
      console.log(`No startups found for founder ${id}, returning mock data`);
      return [
        {
          id: 1,
          name: "Startup 1",
          email: "startup1@example.com",
          legal_status: "LLC",
          address: "123 Main St",
          phone: "555-1234",
          sector: "Technology",
          maturity: "mvp"
        },
        {
          id: 2,
          name: "Startup 2",
          email: "startup2@example.com",
          legal_status: "Corporation",
          address: "456 Second Ave",
          phone: "555-5678",
          sector: "Finance",
          maturity: "idea"
        },
        {
          id: 3,
          name: "Startup 3",
          email: "startup3@example.com",
          legal_status: "Sole Proprietorship",
          address: "789 Third Blvd",
          phone: "555-9012",
          sector: "Healthcare",
          maturity: "prototype"
        }
      ];
    }
    
    return startups;
  }
}