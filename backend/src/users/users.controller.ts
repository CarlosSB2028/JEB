import { Controller, Get, Post, Put, Delete, Param, Body, Query, NotFoundException, BadRequestException } from '@nestjs/common';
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
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ): Promise<{ users: UserDTO[]; pages: number; total: number }> {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    return this.usersService.findAllPaginated(pageNum, limitNum);
  }

  @Get('email/:email')
  async findByEmail(@Param('email') email: string): Promise<UserDTO> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }
    return new UserDTO(user);
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<UserDTO | null> {
    return this.usersService.findOne(id);
  }

  @Get('search/:name')
  async searchByName(@Param('name') name: string): Promise<UserDTO[]> {
    return this.usersService.findByName(name);
  }

  @Post()
  async create(@Body() data: Partial<UserDTO>): Promise<UserDTO | null> {
    return this.usersService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<UserDTO>): Promise<UserDTO | null> {
    if (data.password) {
      const existing = await this.usersService.findOne(id);
      if (!existing) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }
      if (existing.password) {
        throw new BadRequestException('Account already has a password');
      }
    }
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