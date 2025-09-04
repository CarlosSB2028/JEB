import { Injectable } from '@nestjs/common';
import { StartupMigrationService } from './startup.migration.service';
import { EventMigrationService } from './event.migration.service';
// import { FounderMigrationService } from './founder.migration.service';
import { NewsMigrationService } from './news.migration.service';
import { PartnerMigrationService } from './partner.migration.service';
import { InvestorMigrationService } from './investor.migration.service';
// import { NewsDetailMigrationService } from './newsDetail.migration.service';
import { UserMigrationService } from './user.migration.service';

@Injectable()
export class MigrationService {
  constructor(
    private readonly startupMigrationService: StartupMigrationService,
    private readonly eventMigrationService: EventMigrationService,
    // private readonly founderMigrationService: FounderMigrationService,
    private readonly newsMigrationService: NewsMigrationService,
    private readonly partnerMigrationService: PartnerMigrationService,
    private readonly investorMigrationService: InvestorMigrationService,
    // private readonly newsDetailMigrationService: NewsDetailMigrationService,
    private readonly userMigrationService: UserMigrationService,
  ) {}

  async migrateAll(): Promise<void> {
    await this.startupMigrationService.migrateStartups();
    await this.eventMigrationService.migrateEvents();
    // await this.founderMigrationService.migrateFounders();
    await this.newsMigrationService.migrateNews();
    await this.partnerMigrationService.migratePartners();
    await this.investorMigrationService.migrateInvestors();
    // await this.newsDetailMigrationService.migrateNewsDetails();
    await this.userMigrationService.migrateUsers();
  }
}