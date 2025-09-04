import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserDTO } from './user.model';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ): Promise<{ users: UserDTO[]; pages: number; total: number }> {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    return this.usersService.findAllPaginated(pageNum, limitNum);
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<UserDTO> {
    return this.usersService.findOne(id);
  }

  @Post()
  async create(@Body() data: Partial<UserDTO>): Promise<UserDTO> {
    return this.usersService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<UserDTO>): Promise<UserDTO> {
    return this.usersService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return this.usersService.delete(id);
  }
}