import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserDTO } from './user.model';
import * as bcrypt from 'bcryptjs';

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

  async findByEmail(email: string): Promise<UserDTO | null> {
    const user = await this.userRepository.findOne({ where: { email } });
    return user ? new UserDTO(user) : null;
  }

  async findAll(): Promise<UserDTO[]> {
    const users = await this.userRepository.find({ relations: ['founder', 'investor'] });
    return users.map((user) => new UserDTO(user));
  }

  async findOne(id: number): Promise<UserDTO | null> {
    console.log("Looking for user with id:", id);
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['founder', 'investor'],
    });
    return user ? new UserDTO(user) : null;
  }

  async findByName(name: string): Promise<UserDTO[]> {
    const users = await this.userRepository
      .createQueryBuilder('user')
      .where('LOWER(user.name) LIKE :name', { name: `%${name.toLowerCase()}%` })
      .getMany();
    return users.map((user) => new UserDTO(user));
  }

  async create(data: Partial<UserDTO>): Promise<UserDTO | null> {
    try {
      if (data.password) {
        const salt = await bcrypt.genSalt(10);
        data.password = await bcrypt.hash(data.password, salt);
      }
      const user = this.userRepository.create(data);
      const savedUser = await this.userRepository.save(user);
      return new UserDTO(savedUser);
    } catch (error) {
      console.error('Error while creating user:', error);
      throw error;
    }
  }

  async update(id: number, data: Partial<UserDTO>): Promise<UserDTO> {
    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
    }

    const existing = await this.userRepository.findOne({ where: { id } });
    if (!existing) {
      throw new Error(`User with ID ${id} not found`);
    }

    Object.assign(existing, data);
    const savedUser = await this.userRepository.save(existing);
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

  async findAllPaginated(page: number, limit: number): Promise<{ users: UserDTO[]; pages: number; total: number }> {
    const [users, total] = await this.userRepository.findAndCount({
      relations: ['founder', 'investor'],
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'ASC' },
    });
    const pages = Math.ceil(total / limit) || 1;
    return {
      users: users.map((user) => new UserDTO(user)),
      pages,
      total,
    };
  }
}