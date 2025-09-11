// ...existing code...
import { Controller, Get, Post, Put, Delete, Param, Body, Query, Req, UseGuards } from '@nestjs/common';
import { StartupsService } from './startups.service';
import { StartupDTO } from './startup.model';
import { StartupMigrationService } from '../migration/startup.migration.service';
import { StartupEngagementDTO } from './startup-engagement.dto';

@Controller('startups')
export class StartupsController {
  constructor(
    private readonly startupsService: StartupsService,
    private readonly startupMigrationService: StartupMigrationService
  ) {}

  // Like or dislike a startup
  @Post(':id/engagement')
  async engage(
    @Param('id') id: number,
    @Body() dto: StartupEngagementDTO,
  ) {
    return this.startupsService.engage(id, dto);
  }

  // Get engagement stats for a startup
  @Get(':id/engagement-stats')
  async getEngagementStats(@Param('id') id: number) {
    return this.startupsService.getEngagementStats(id);
  }

  @Post(':id/view')
  async incrementView(@Param('id') id: number) {
    return this.startupsService.incrementView(id);
  }

  @Get()
  async findAll(
    @Query('name') name?: string,
    @Query('sector') sector?: string,
    @Query('maturity') maturity?: string,
    @Query('sort') sort?: string,
  ): Promise<StartupDTO[]> {
    return this.startupsService.findAll({
      name,
      sector,
      maturity,
      sort,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<StartupDTO | null> {
    return this.startupsService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<StartupDTO>): Promise<StartupDTO> {
    return this.startupsService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<StartupDTO>): Promise<StartupDTO> {
    return this.startupsService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.startupsService.delete(id);
  }

  @Post('migrate')
  async migrate() {
    return this.startupMigrationService.migrateStartups();
  }
}