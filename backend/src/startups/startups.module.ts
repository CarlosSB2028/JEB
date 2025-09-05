import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StartupsService } from './startups.service';
import { StartupsController } from './startups.controller';
import { Startup } from '../entities/startup.entity';
import { StartupMigrationService } from '../migration/startup.migration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Startup])],
  providers: [StartupsService, StartupMigrationService],
  controllers: [StartupsController],
  exports: [StartupsService, StartupMigrationService],
})
export class StartupsModule {}