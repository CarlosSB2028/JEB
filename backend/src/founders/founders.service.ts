import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Founder } from '../entities/founder.entity';
import { FounderDTO } from './founder.model';

@Injectable()
export class FoundersService {
  constructor(
    @InjectRepository(Founder)
    private readonly founderRepository: Repository<Founder>,
  ) {}

  async findAll(): Promise<FounderDTO[]> {
    const founders = await this.founderRepository.find({ relations: ['startups'] });
    return founders.map((f) =>
      new FounderDTO({
        id: f.id,
        name: f.name,
        startupId: f.startups?.[0]?.id ?? null,
        startupIds: Array.isArray(f.startups) ? f.startups.map((s) => s.id) : [],
      }),
    );
  }

  async findOne(id: number): Promise<FounderDTO | null> {
    const f = await this.founderRepository.findOne({
      where: { id },
      relations: ['startups'],
    });
    return f
      ? new FounderDTO({
        id: f.id,
        name: f.name,
        startupId: f.startups?.[0]?.id ?? null,
        startupIds: Array.isArray(f.startups) ? f.startups.map((s) => s.id) : [],
      })
      : null;
  }

  async findByName(name: string): Promise<FounderDTO | null> {
    const f = await this.founderRepository.findOne({
      where: { name },
      relations: ['startups'],
    });
    return f
      ? new FounderDTO({
        id: f.id,
        name: f.name,
        startupId: f.startups?.[0]?.id ?? null,
        startupIds: Array.isArray(f.startups) ? f.startups.map((s) => s.id) : [],
      })
      : null;
  }

  async create(data: Partial<FounderDTO>): Promise<FounderDTO> {
  const entity = this.founderRepository.create({ id: (data as any).id ?? undefined, name: data.name });
    const saved = await this.founderRepository.save(entity);

    if (data.startupId) {
      await this.update(saved.id, { startupId: data.startupId });
    }

    const reloaded = await this.founderRepository.findOne({
      where: { id: saved.id },
      relations: ['startups'],
    });

    return new FounderDTO({
      id: reloaded!.id,
      name: reloaded!.name,
      startupId: reloaded!.startups?.[0]?.id ?? null,
      startupIds: Array.isArray(reloaded!.startups) ? reloaded!.startups.map((s) => s.id) : [],
    });
  }

  async update(id: number, data: Partial<FounderDTO>): Promise<FounderDTO | null> {
    if (typeof data.name === 'string') {
      await this.founderRepository.update(id, { name: data.name });
    }

    if (data.startupId) {
      const linked = await this.founderRepository
        .createQueryBuilder()
        .relation(Founder, 'startups')
        .of(id)
        .loadMany();

      const alreadyLinked = linked?.some((s) => s.id === data.startupId);
      if (!alreadyLinked) {
        await this.founderRepository
          .createQueryBuilder()
          .relation(Founder, 'startups')
          .of(id)
          .add(data.startupId);
      }
    }

    const f = await this.founderRepository.findOne({
      where: { id },
      relations: ['startups'],
    });

    return f
      ? new FounderDTO({
        id: f.id,
        name: f.name,
        startupId: f.startups?.[0]?.id ?? null,
        startupIds: Array.isArray(f.startups) ? f.startups.map((s) => s.id) : [],
      })
      : null;
  }

  async delete(id: number): Promise<void> {
    await this.founderRepository.delete(id);
  }

  async getStartupsByFounderId(id: number): Promise<any[]> {
    const founder = await this.founderRepository.findOne({
      where: { id },
      relations: ['startups'],
    });

    if (!founder || !founder.startups) {
      return [];
    }

    return founder.startups.map(startup => ({
      id: startup.id,
      name: startup.name,
      email: startup.email,
      legal_status: startup.legal_status,
      address: startup.address,
      phone: startup.phone,
      sector: startup.sector,
      maturity: startup.maturity
    }));
  }
}