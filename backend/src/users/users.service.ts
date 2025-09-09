import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserDTO } from './user.model';
import * as bcrypt from 'bcryptjs';
import { Founder } from '../entities/founder.entity';
import { Investor } from '../entities/investor.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  @InjectRepository(Founder)
  private readonly founderRepository: Repository<Founder>,
  @InjectRepository(Investor)
  private readonly investorRepository: Repository<Investor>,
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

      const entityData: any = { ...data };
      // Only assign relation objects if the referenced records exist locally.
      if (data.investorId !== undefined && data.investorId !== null) {
        const inv = await this.investorRepository.findOne({ where: { id: data.investorId } });
        if (inv) {
          entityData.investor = { id: data.investorId } as any;
        } else {
          console.warn(`Investor id ${data.investorId} not found locally — creating stub investor`);
          try {
            await this.investorRepository.save({ id: data.investorId, name: `Imported investor ${data.investorId}`, email: `investor-${data.investorId}@import.local` } as any);
            entityData.investor = { id: data.investorId } as any;
          } catch (e) {
            console.warn(`Failed to create stub investor ${data.investorId}: ${e?.message ?? e}`);
          }
        }
        delete entityData.investorId;
      }
      if (data.founderId !== undefined && data.founderId !== null) {
        const f = await this.founderRepository.findOne({ where: { id: data.founderId } });
        if (f) {
          entityData.founder = { id: data.founderId } as any;
        } else {
          console.warn(`Founder id ${data.founderId} not found locally — creating stub founder`);
          try {
            await this.founderRepository.save({ id: data.founderId, name: `Imported founder ${data.founderId}` } as any);
            entityData.founder = { id: data.founderId } as any;
          } catch (e) {
            console.warn(`Failed to create stub founder ${data.founderId}: ${e?.message ?? e}`);
          }
        }
        delete entityData.founderId;
      }

      const user = this.userRepository.create(entityData);
  const savedUser = await this.userRepository.save(user);
  return new UserDTO(savedUser as any);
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
    if (data.investorId !== undefined) {
      if (data.investorId) {
        const inv = await this.investorRepository.findOne({ where: { id: data.investorId } });
        existing.investor = inv ? ({ id: data.investorId } as any) : null;
      } else {
        existing.investor = undefined as any;
      }
    }
    if (data.founderId !== undefined) {
      if (data.founderId) {
        const f = await this.founderRepository.findOne({ where: { id: data.founderId } });
        existing.founder = f ? ({ id: data.founderId } as any) : null;
      } else {
        existing.founder = undefined as any;
      }
    }

    const clone = { ...data } as any;
    delete clone.investorId;
    delete clone.founderId;
    Object.assign(existing, clone);
  const savedUser = await this.userRepository.save(existing);
  return new UserDTO(savedUser as any);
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