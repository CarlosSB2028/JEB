import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';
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
})
export class AppModule {}
