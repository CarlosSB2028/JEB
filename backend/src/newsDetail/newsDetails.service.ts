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
    const newsDetail = await this.newsDetailRepository.findOne({
      where: { id },
      relations: ['startup'],
    });
    return newsDetail ? new NewsDetailDTO(newsDetail) : null;
  }

  async create(data: Partial<NewsDetailDTO>): Promise<NewsDetailDTO | null> {
    const newsDetail = this.newsDetailRepository.create(data);
    const savedNewsDetail = await this.newsDetailRepository.save(newsDetail);
    return new NewsDetailDTO(savedNewsDetail);
  }

  async update(id: number, data: Partial<NewsDetailDTO>): Promise<NewsDetailDTO | null> {
    await this.newsDetailRepository.update(id, data);
    const updatedNewsDetail = await this.findOne(id);
    return updatedNewsDetail;
  }

  async delete(id: number): Promise<void> {
    const newsDetail = await this.newsDetailRepository.findOne({ where: { id } });
    if (!newsDetail) {
      throw new Error(`NewsDetail with ID ${id} not found`);
    }
    const result = await this.newsDetailRepository.delete(id);
    if (result.affected === 0) {
      throw new Error(`Failed to delete NewsDetail with ID ${id}`);
    }
  }
}