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
    const founders = await this.founderRepository.find({ relations: ['startup'] });
    return founders.map((founder) => new FounderDTO(founder));
  }

  async findOne(id: number): Promise<FounderDTO> {
    const founder = await this.founderRepository.findOne({
      where: { id },
      relations: ['startup'],
    });
    if (!founder) {
      throw new Error(`Founder with ID ${id} not found`);
    }
    return new FounderDTO(founder);
  }

  async create(data: Partial<FounderDTO>): Promise<FounderDTO> {
    const founder = this.founderRepository.create(data);
    const savedFounder = await this.founderRepository.save(founder);
    return new FounderDTO(savedFounder);
  }

  async update(id: number, data: Partial<FounderDTO>): Promise<FounderDTO> {
    await this.founderRepository.update(id, data);
    const updatedFounder = await this.findOne(id);
    return updatedFounder;
  }
  async delete(id: number): Promise<void> {
    const founder = await this.founderRepository.findOne({ where: { id } });
    if (!founder) {
      throw new Error(`Founder with ID ${id} not found`);
    }
    const result = await this.founderRepository.delete(id);
    if (result.affected === 0) {
      throw new Error(`Failed to delete Founder with ID ${id}`);
    }
  }
}