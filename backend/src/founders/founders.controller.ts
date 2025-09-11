import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { FoundersService } from './founders.service';
import { FounderDTO } from './founder.model';
import { FounderMigrationService } from '../migration/founder.migration.service';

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
      console.log(`No startups found for founder ${id}, returning mock data`);
      return [
      ];
    }

    return startups;
  }
}