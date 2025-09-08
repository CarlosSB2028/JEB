import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { News } from '../entities/news.entity';
import { NewsDTO } from './news.model';
import { NewsDetail } from '../entities/newsDetail.entity';
import { InjectRepository as InjectRepositoryDetail } from '@nestjs/typeorm';

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(News)
    private readonly newsRepository: Repository<News>,
    @InjectRepository(NewsDetail)
    private readonly newsDetailRepository: Repository<NewsDetail>,
  ) {}

  async findAll(): Promise<NewsDTO[]> {
    const news = await this.newsRepository.find({ relations: ['startup'] });
    return news.map((item) => new NewsDTO(item));
  }

  async findOne(id: number): Promise<NewsDTO | null> {
    const newsItem = await this.newsRepository.findOne({
      where: { id },
      relations: ['startup'],
    });
    if (!newsItem) return null;

    const newsDetail = await this.newsDetailRepository.findOne({
      where: { title: newsItem.title },
    });

    const dto = new NewsDTO(newsItem);
    if (newsDetail) {
      dto.description = newsDetail.description;
    }
    return dto;
  }

  async create(data: Partial<NewsDTO>): Promise<NewsDTO> {
    const newsItem = this.newsRepository.create(data);
    const savedNews = await this.newsRepository.save(newsItem);
    return new NewsDTO(savedNews);
  }

  async update(id: number, data: Partial<NewsDTO>): Promise<NewsDTO | null> {
    await this.newsRepository.update(id, data);
    const updatedNews = await this.findOne(id);
    return updatedNews;
  }

  async delete(id: number): Promise<void> {
    const newsItem = await this.newsRepository.findOne({ where: { id } });
    if (!newsItem) {
      throw new Error(`News with ID ${id} not found`);
    }
    const result = await this.newsRepository.delete(id);
    if (result.affected === 0) {
      throw new Error(`Failed to delete News with ID ${id}`);
    }
  }
}