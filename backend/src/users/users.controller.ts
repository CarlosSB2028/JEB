import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './user.entity';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  async getAllUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<{ users: User[]; total: number; pages: number }> {
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;

    return this.usersService.getAllUsers(pageNum, limitNum);
  }

    @Post()
    async createUser(
        @Body('name') name: string,
        @Body('email') email: string,
        @Body('password') password: string,
    ): Promise<User> {
        return this.usersService.createUser(name, email, password);
    }


  @Delete(':id')
  async deleteUser(@Param('id') id: string): Promise<void> {
    return this.usersService.deleteUser(id);
  }
}
