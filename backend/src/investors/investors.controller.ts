import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { InvestorsService } from './investors.service';
import { InvestorDTO } from './investor.model';
import { InvestorMigrationService } from 'src/migration/investor.migration.service';

@Controller('investors')
export class InvestorsController {
  constructor(
    private readonly investorsService: InvestorsService,
    private readonly investorMigrationService: InvestorMigrationService
  ) {}

  @Get()
  async findAll(): Promise<InvestorDTO[]> {
    return this.investorsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<InvestorDTO | null> {
    return this.investorsService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<InvestorDTO>): Promise<InvestorDTO | null> {
    return this.investorsService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<InvestorDTO>): Promise<InvestorDTO | null> {
    return this.investorsService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.investorsService.delete(id);
  }

  @Post('migrate')
  async migrate() {
    return this.investorMigrationService.migrateInvestors();
  }
}