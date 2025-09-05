import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { PartnersService } from './partners.service';
import { PartnerDTO } from './partner.model';
import { PartnerMigrationService } from '../migration/partner.migration.service';

@Controller('partners')
export class PartnersController {
  constructor(
    private readonly partnersService: PartnersService,
    private readonly partnerMigrationService: PartnerMigrationService,
  ) {}

  @Get()
  async findAll(): Promise<PartnerDTO[]> {
    return this.partnersService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<PartnerDTO | null> {
    return this.partnersService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<PartnerDTO>): Promise<PartnerDTO | null> {
    return this.partnersService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<PartnerDTO>): Promise<PartnerDTO | null> {
    return this.partnersService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.partnersService.delete(id);
  }

  @Post('migrate')
  async migrate(): Promise<void> {
    return this.partnerMigrationService.migratePartners();
  }
}