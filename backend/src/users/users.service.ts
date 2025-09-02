import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async getAllUsers(): Promise<User[]> {
    return this.usersRepository.find();
  }

  async createUser(name: string, email: string): Promise<User> {
    try {
      const existingUser = await this.usersRepository.findOne({ where: { email } });
      if (existingUser) {
        throw new HttpException('Cet email est déjà utilisé', HttpStatus.CONFLICT);
      }

      const user = this.usersRepository.create({ name, email });
      return await this.usersRepository.save(user);
    } catch (error) {
      console.error('Error creating user:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('Erreur lors de la création de l\'utilisateur', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async deleteUser(id: string): Promise<void> {
    try {
      const result = await this.usersRepository.delete(id);
      if (result.affected === 0) {
        throw new HttpException('Utilisateur non trouvé', HttpStatus.NOT_FOUND);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('Erreur lors de la suppression de l\'utilisateur', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
