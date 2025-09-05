import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, FindOptionsOrder, In } from 'typeorm';
import { Startup } from '../entities/startup.entity';
import { StartupDTO } from './startup.model';

interface FilterOptions {
  name?: string;
  sector?: string;
  maturity?: string;
  sort?: string;
}

@Injectable()
export class StartupsService {
  constructor(
    @InjectRepository(Startup)
    private readonly startupRepository: Repository<Startup>,
  ) {}

  async findAll(options?: FilterOptions): Promise<StartupDTO[]> {
    const where: any = {};
    const order: FindOptionsOrder<Startup> = {};

    if (options?.name) {
      where.name = ILike(`%${options.name}%`);
    }

    if (options?.sector) {
      const sectors = options.sector.split(',');
      if (sectors.length === 1) {
        where.sector = sectors[0];
      } else if (sectors.length > 1) {
        where.sector = In(sectors);
      }
    }

    if (options?.maturity) {
      const maturityLevels = options.maturity.split(',');
      if (maturityLevels.length === 1) {
        where.maturity = maturityLevels[0];
      } else if (maturityLevels.length > 1) {
        where.maturity = In(maturityLevels);
      }
    }

    if (options?.sort) {
      const [field, direction] = options.sort.split(':');
      if (field) {
        order[field] = (direction === 'desc') ? 'DESC' : 'ASC';
      }
    }

    const startups = await this.startupRepository.find({
      where,
      order,
      relations: ['founders', 'news'],
    });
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