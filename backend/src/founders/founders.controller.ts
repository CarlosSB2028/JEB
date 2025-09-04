import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { FoundersService } from './founders.service';
import { FounderDTO } from './founder.model';

@Controller('founders')
export class FoundersController {
  constructor(private readonly foundersService: FoundersService) {}

  @Get()
  async findAll(): Promise<FounderDTO[]> {
    return this.foundersService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<FounderDTO> {
    return this.foundersService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<FounderDTO>): Promise<FounderDTO> {
    return this.foundersService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<FounderDTO>): Promise<FounderDTO> {
    return this.foundersService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.foundersService.delete(id);
  }
}