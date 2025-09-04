import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Startup } from '../entities/startup.entity';
import { StartupDTO } from './startup.model';

@Injectable()
export class StartupsService {
  constructor(
    @InjectRepository(Startup)
    private readonly startupRepository: Repository<Startup>,
  ) {}

  async findAll(): Promise<StartupDTO[]> {
    const startups = await this.startupRepository.find({ relations: ['founders', 'news'] });
    return startups.map((startup) => new StartupDTO(startup));
  }

  async findOne(id: number): Promise<StartupDTO | null> {
    const startup = await this.startupRepository.findOne({
      where: { id },
      relations: ['founders', 'news', 'newsDetails'],
    });
    return startup ? new StartupDTO(startup) : null;
  }

  async findByEmail(email: string): Promise<StartupDTO | null> {
    const startup = await this.startupRepository.findOne({ where: { email } });
    return startup ? new StartupDTO(startup) : null;
  }

  async create(data: Partial<StartupDTO>): Promise<StartupDTO> {
    const startup = this.startupRepository.create(data);
    const savedStartup = await this.startupRepository.save(startup);
    return new StartupDTO(savedStartup);
  }

  async update(id: number, data: Partial<StartupDTO>): Promise<StartupDTO> {
    const startup = await this.startupRepository.findOne({ where: { id } });
    if (!startup) {
      throw new Error(`Startup with ID ${id} not found`);
    }
    const updated = this.startupRepository.merge(startup, data);
    const savedStartup = await this.startupRepository.save(updated);
    return new StartupDTO(savedStartup);
  }

  async delete(id: number): Promise<void> {
    const startup = await this.startupRepository.findOne({ where: { id } });
    if (!startup) {
      throw new Error(`Startup with ID ${id} not found`);
    }
    const result = await this.startupRepository.delete(id);
    if (result.affected === 0) {
      throw new Error(`Failed to delete Startup with ID ${id}`);
    }
  }
}