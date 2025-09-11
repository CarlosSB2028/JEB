import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, FindOptionsOrder, In } from 'typeorm';
import { Startup } from '../entities/startup.entity';
import { StartupEngagement } from '../entities/startup-engagement.entity';
import { StartupDTO } from './startup.model';
import { StartupEngagementDTO } from './startup-engagement.dto';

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
    @InjectRepository(StartupEngagement)
    private readonly engagementRepository: Repository<StartupEngagement>,
  ) {}
  // Increment view count for a startup
  async incrementView(startupId: number) {
    await this.startupRepository.increment({ id: startupId }, 'views', 1);
    const startup = await this.startupRepository.findOne({ where: { id: startupId } });
    return { views: startup?.views ?? 0 };
  }

  // Like or dislike a startup
  async engage(startupId: number, dto: StartupEngagementDTO) {
    const { userId, action } = dto;
    let engagement = await this.engagementRepository.findOne({ where: { user: { id: userId }, startup: { id: startupId } }, relations: ['user', 'startup'] });
    if (!engagement) {
      engagement = this.engagementRepository.create({ user: { id: userId } as any, startup: { id: startupId } as any, action });
    } else {
      engagement.action = action;
    }
    await this.engagementRepository.save(engagement);
    // Update counts
    const [likes, dislikes] = await Promise.all([
      this.engagementRepository.count({ where: { startup: { id: startupId }, action: 'like' } }),
      this.engagementRepository.count({ where: { startup: { id: startupId }, action: 'dislike' } })
    ]);
    await this.startupRepository.update(startupId, { likes, dislikes });
    return { likes, dislikes };
  }

  // Get engagement stats for a startup
  async getEngagementStats(startupId: number) {
    const [likes, dislikes, views] = await Promise.all([
      this.engagementRepository.count({ where: { startup: { id: startupId }, action: 'like' } }),
      this.engagementRepository.count({ where: { startup: { id: startupId }, action: 'dislike' } }),
      this.startupRepository.findOne({ where: { id: startupId } }).then(s => s?.views ?? 0)
    ]);
    return { likes, dislikes, views };
  }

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
      relations: ['founders', 'news', 'newsDetail'],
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