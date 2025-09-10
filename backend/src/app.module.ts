import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {AuthModule} from "./auth/auth.module";
import {ConfigModule, ConfigService} from "@nestjs/config";

import { UsersModule } from './users/users.module';
import { InvestorsModule } from './investors/investors.module';
import { FoundersModule } from './founders/founders.module';
import { StartupsModule } from './startups/startups.module';
import { PartnersModule } from './partners/partners.module';
import { NewsModule } from './news/news.module';
import { EventsModule } from './events/events.module';
import { NewsDetailsModule } from './newsDetail/newsDetails.module';
import { MessagesModule } from './messages/messages.module';
import { OpportunitiesModule } from './opportunities/opportunities.module';
import { DashboardModule } from './dashboard/dashboard.module';

import { User } from './entities/user.entity';
import { Investor } from './entities/investor.entity';
import { Founder } from './entities/founder.entity';
import { Startup } from './entities/startup.entity';
import { FounderDocument } from './entities/founder-document.entity';
import { Partner } from './entities/partner.entity';
import { News } from './entities/news.entity';
import { NewsDetail } from './entities/newsDetail.entity';
import { Event } from './entities/event.entity';
import { Message } from './entities/message.entity';

import { APIInvestorsController } from './investors.controller';
import { APIStartupsController } from './startups.controller';
import { APIPartnersController } from './partners.controller';
import { APINewsController } from './news.controller';
import { APIEventsController } from './events.controller';
import { APIUsersController } from './users.controller';

import { InvestorsController } from './investors/investors.controller';
import { StartupsController } from './startups/startups.controller';
import { PartnersController } from './partners/partners.controller';
import { NewsController } from './news/news.controller';
import { EventsController } from './events/events.controller';
import { UsersController } from './users/users.controller';
import { FoundersController } from './founders/founders.controller';
import { NewsDetailsController } from './newsDetail/newsDetails.controller';
import { MessagesController } from './messages/messages.controller';

import { MigrationService } from './migration/migration.service';
import { FounderUserLinkerService } from './migration/founder-user-linker.service';
import { StartupMigrationService } from './migration/startup.migration.service';
import { EventMigrationService } from './migration/event.migration.service';
import { FounderMigrationService } from './migration/founder.migration.service';
import { NewsMigrationService } from './migration/news.migration.service';
import { PartnerMigrationService } from './migration/partner.migration.service';
import { InvestorMigrationService } from './migration/investor.migration.service';
import { UserMigrationService } from './migration/user.migration.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
            type: 'sqlite',
            database: configService.get<string>('DATABASE_URL'),
            entities: [User, Founder, FounderDocument, Investor, Startup, Partner, News, NewsDetail, Event, Message],
            autoLoadEntities: true,
            synchronize: true,
            logging: true,
        }),
    }),
  TypeOrmModule.forFeature([User, Founder, FounderDocument, Investor, Startup, Partner, News, NewsDetail, Event]), // Ajout de toutes les entités
    AuthModule,
    UsersModule,
    StartupsModule,
    InvestorsModule,
    FoundersModule,
    PartnersModule,
    NewsModule,
    EventsModule,
    NewsDetailsModule,
    OpportunitiesModule,
    DashboardModule,
    MessagesModule,
  ],
  controllers: [MessagesController, FoundersController, NewsDetailsController, UsersController, InvestorsController, StartupsController, PartnersController, NewsController, EventsController],
  providers: [
    MigrationService,
    FounderUserLinkerService,
    StartupMigrationService,
    EventMigrationService,
    FounderMigrationService,
    NewsMigrationService,
    PartnerMigrationService,
    InvestorMigrationService,
    UserMigrationService,
  ],
})
export class AppModule {}
