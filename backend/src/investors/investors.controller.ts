import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { InvestorsService } from './investors.service';
import { InvestorDTO } from './investor.model';

@Controller('investors')
export class InvestorsController {
  constructor(private readonly investorsService: InvestorsService) {}

  @Get()
  async findAll(): Promise<InvestorDTO[]> {
    return this.investorsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<InvestorDTO> {
    return this.investorsService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<InvestorDTO>): Promise<InvestorDTO> {
    return this.investorsService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<InvestorDTO>): Promise<InvestorDTO> {
    return this.investorsService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.investorsService.delete(id);
  }
}