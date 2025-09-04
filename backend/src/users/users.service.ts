import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserDTO } from './user.model';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findByUsernameOrEmail(identifier: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: [{ name: identifier }, { email: identifier }],
    });
  }

  async findAll(): Promise<UserDTO[]> {
    const users = await this.userRepository.find({ relations: ['founder', 'investor'] });
    console.log("users in backend:" + JSON.stringify(users));
    return users.map((user) => new UserDTO(user));
  }

  async findOne(id: number): Promise<UserDTO> {
    console.log("Looking for user with id:", id);
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['founder', 'investor'],
    });
    if (!user) {
      throw new Error(`User with ID ${id} not found`);
    }
    return new UserDTO(user);
  }

  async create(data: Partial<UserDTO>): Promise<UserDTO> {
    try {
      const user = this.userRepository.create(data);
      const savedUser = await this.userRepository.save(user);
      return new UserDTO(savedUser);
    } catch (error) {
      console.error('Erreur lors de la création de l’utilisateur :', error);
      throw error;
    }
  }

  async update(id: number, data: Partial<UserDTO>): Promise<UserDTO> {
    const user = await this.userRepository.preload({ id, ...data });
    if (!user) {
      throw new Error(`User with ID ${id} not found`);
    }
    const savedUser = await this.userRepository.save(user);
    return new UserDTO(savedUser);
  }

  async delete(id: number): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new Error(`User with ID ${id} not found`);
    }
    const result = await this.userRepository.delete(id);
    if (result.affected === 0) {
      throw new Error(`Failed to delete user with ID ${id}`);
    }
  }
}