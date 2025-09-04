import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvestorsService } from './investors.service';
import { InvestorsController } from './investors.controller';
import { Investor } from '../entities/investor.entity';
import { InvestorMigrationService } from '../migration/investor.migration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Investor])],
  providers: [InvestorsService, InvestorMigrationService],
  controllers: [InvestorsController],
  exports: [InvestorsService, InvestorMigrationService],
})
export class InvestorsModule {}