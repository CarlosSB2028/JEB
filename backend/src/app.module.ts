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

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      entities: [User],
      synchronize: true,
    }),
    UsersModule,
  ],
  controllers: [DataController, InvestorsController, StartupsController, PartnersController, NewsController, EventsController],
})
export class AppModule {}
