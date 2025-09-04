import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserDTO } from './user.model';
import { UserMigrationService } from '../migration/user.migration.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly userMigrationService: UserMigrationService,
  ) {}

  @Get()
  async findAll(): Promise<UserDTO[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<UserDTO | null> {
    return this.usersService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<UserDTO>): Promise<UserDTO | null> {
    return this.usersService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<UserDTO>): Promise<UserDTO | null> {
    return this.usersService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.usersService.delete(id);
  }

  @Post('migrate')
  async migrate(): Promise<void> {
    return this.userMigrationService.migrateUsers();
  }
}