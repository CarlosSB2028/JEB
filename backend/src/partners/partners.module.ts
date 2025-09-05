import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PartnersService } from './partners.service';
import { PartnersController } from './partners.controller';
import { Partner } from '../entities/partner.entity';
import { PartnerMigrationService } from '../migration/partner.migration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Partner])],
  providers: [PartnersService, PartnerMigrationService],
  controllers: [PartnersController],
  exports: [PartnersService, PartnerMigrationService],
})
export class PartnersModule {}