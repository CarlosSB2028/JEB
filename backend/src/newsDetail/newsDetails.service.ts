import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NewsDetail } from '../entities/newsDetail.entity';
import { NewsDetailDTO } from './newsDetail.model';

@Injectable()
export class NewsDetailsService {
  constructor(
    @InjectRepository(NewsDetail)
    private readonly newsDetailRepository: Repository<NewsDetail>,
  ) {}

  async findAll(): Promise<NewsDetailDTO[]> {
    const newsDetails = await this.newsDetailRepository.find({ relations: ['startup'] });
    return newsDetails.map((item) => new NewsDetailDTO(item));
  }

  async findOne(id: number): Promise<NewsDetailDTO | null> {
    const entity = await this.newsDetailRepository.findOne({ where: { id }, relations: ['startup'] });
    return entity ? new NewsDetailDTO(entity) : null;
  }

  async create(data: Partial<NewsDetailDTO>): Promise<NewsDetailDTO | null> {
    const mapped: Partial<NewsDetail> & { startup_id?: number } = { ...(data as any) };
    if (mapped.startup_id) {
      (mapped as any).startup = { id: mapped.startup_id };
      delete (mapped as any).startup_id;
    }
    const entity = this.newsDetailRepository.create(mapped as Partial<NewsDetail>);
    const saved = await this.newsDetailRepository.save(entity);
    return new NewsDetailDTO(saved);
  }

  async update(id: number, data: Partial<NewsDetailDTO>): Promise<NewsDetailDTO | null> {
    const mapped: Partial<NewsDetail> & { startup_id?: number } = { ...(data as any) };
    if (mapped.startup_id) {
      (mapped as any).startup = { id: mapped.startup_id };
      delete (mapped as any).startup_id;
    }
    const preloaded = await this.newsDetailRepository.preload({ id, ...(mapped as any) });
    if (!preloaded) return null;
    const saved = await this.newsDetailRepository.save(preloaded);
    return new NewsDetailDTO(saved);
  }

  async delete(id: number): Promise<void> {
    await this.newsDetailRepository.delete(id);
  }
}