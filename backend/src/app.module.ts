import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';
import { DataController } from './data.controller';
import { InvestorsController } from './investors.controller';
import { StartupsController } from './startups.controller';
import { PartnersController } from './partners.controller';
import { NewsController } from './news.controller';
import { EventsController } from './events.controller';
import {AuthModule} from "./auth/auth.module";
import {ConfigModule, ConfigService} from "@nestjs/config";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
            type: 'sqlite',
            database: configService.get<string>('DATABASE_URL'),
            entities: [User],
            autoLoadEntities: true,
            synchronize: true,
            logging: true,
        }),
    }),
    UsersModule,
    AuthModule,
  ],
  controllers: [DataController, InvestorsController, StartupsController, PartnersController, NewsController, EventsController],
})
export class AppModule {}
