import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {AuthModule} from "./auth/auth.module";
import {ConfigModule, ConfigService} from "@nestjs/config";
import { DataController } from './data.controller';

import { UsersModule } from './users/users.module';
import { InvestorsModule } from './investors/investors.module';
import { FoundersModule } from './founders/founders.module';
import { StartupsModule } from './startups/startups.module';
import { PartnersModule } from './partners/partners.module';
import { NewsModule } from './news/news.module';
// import { NewsDetailsModule } from './newsDetail/newsDetails.module';
import { EventsModule } from './events/events.module';

import { User } from './entities/user.entity';
import { Investor } from './entities/investor.entity';
import { Founder } from './entities/founder.entity';
import { Startup } from './entities/startup.entity';
import { Partner } from './entities/partner.entity';
import { News } from './entities/news.entity';
import { NewsDetail } from './entities/newsDetail.entity';
import { Event } from './entities/event.entity';

// Alex's controllers (API)
import { UsersController } from './users/users.controller';
import { InvestorsController } from './investors.controller';
import { StartupsController } from './startups.controller';
import { PartnersController } from './partners.controller';
import { NewsController } from './news.controller';
import { EventsController } from './events.controller';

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
            entities: [User, Founder, Investor, Startup, Partner, News, NewsDetail, Event],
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
    // NewsDetailsModule,
    EventsModule,
  ],
  controllers: [DataController, InvestorsController, StartupsController, PartnersController, NewsController, EventsController],
  providers: [
    MigrationService,
  ],
})
export class AppModule {}
