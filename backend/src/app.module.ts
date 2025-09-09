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

import { User } from './entities/user.entity';
import { Investor } from './entities/investor.entity';
import { Founder } from './entities/founder.entity';
import { Startup } from './entities/startup.entity';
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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
            type: 'sqlite',
            database: configService.get<string>('DATABASE_URL'),
            entities: [User, Founder, Investor, Startup, Partner, News, NewsDetail, Event, Message],
            autoLoadEntities: true,
            synchronize: true,
            logging: true,
        }),
    }),
    AuthModule,
    UsersModule,
    StartupsModule,
    InvestorsModule,
    FoundersModule,
    PartnersModule,
    NewsModule,
    EventsModule,
    NewsDetailsModule,
    MessagesModule,
  ],
  controllers: [MessagesController, FoundersController, NewsDetailsController, UsersController, InvestorsController, StartupsController, PartnersController, NewsController, EventsController],
  providers: [
    MigrationService,
  ],
})
export class AppModule {}
