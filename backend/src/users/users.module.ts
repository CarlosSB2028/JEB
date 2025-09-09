import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from '../entities/user.entity';
import { UserMigrationService } from '../migration/user.migration.service';
import { Founder } from '../entities/founder.entity';
import { Investor } from '../entities/investor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Founder, Investor])],
  providers: [UsersService, UserMigrationService],
  controllers: [UsersController],
  exports: [UsersService, UserMigrationService], // Export if needed elsewhere
})
export class UsersModule {}