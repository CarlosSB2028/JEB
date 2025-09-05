import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FoundersService } from './founders.service';
import { FoundersController } from './founders.controller';
import { Founder } from '../entities/founder.entity';
import { FounderMigrationService } from '../migration/founder.migration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Founder])],
  providers: [FoundersService, FounderMigrationService],
  controllers: [FoundersController],
  exports: [FoundersService, FounderMigrationService],
})
export class FoundersModule {}