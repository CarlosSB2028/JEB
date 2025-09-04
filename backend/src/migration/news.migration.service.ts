import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { NewsService } from '../news/news.service';
import { NewsDTO } from '../news/news.model';
import { NewsDetailDTO } from '../newsDetail/newsDetail.model';
import { NewsDetailsService } from 'src/newsDetail/newsDetails.service';

@Injectable()
export class NewsMigrationService {
  private readonly logger = new Logger(NewsMigrationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly newsService: NewsService,
    private readonly newsDetailsService: NewsDetailsService,
  ) {}

  async migrateNews(): Promise<void> {
    console.log('News migration started');
    const apiUrl = this.configService.get<string>('JEB_API_URL');
    const apiKey = this.configService.get<string>('JEB_API_KEY');
    try {
      const response = await axios.get(`${apiUrl}/news`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      const newsList = response.data as NewsDTO[];
      console.log('[DEBUG] Fetched newsList:', newsList);

      for (const news of newsList) {
        try {

          console.log(`[DEBUG] Processing news id=${news.id}`);
          const responseDetail = await axios.get(`${apiUrl}/news/${news.id}`, {
            headers: {
              'X-Group-Authorization': apiKey || '',
            },
          });
          console.log(`[DEBUG] Fetched news detail for news id=${news.id}:`, responseDetail.data);

          const details: NewsDetailDTO[] = Array.isArray(responseDetail.data)
            ? responseDetail.data
            : responseDetail.data
              ? [responseDetail.data]
              : [];

          const existing_news_detail = await this.newsDetailsService.findOne(news.id);

          const existing_news = await this.newsService.findOne(news.id);
          if (existing_news) {
            await this.newsService.update(existing_news.id, news);
          } else {
            await this.newsService.create(news);
          }

          try {
            for (const detail of details) {
              // Do NOT set detail.newsId here
              console.log(`[DEBUG] Processing news detail for news id=${news.id}:`, detail);
              if (existing_news_detail) {
                await this.newsDetailsService.update(existing_news_detail.id, detail);
              } else {
                await this.newsDetailsService.create(detail);
              }
            }
          } catch (err) {
            this.logger.error(`[INNER] Failed to process news details for news ${news.id}: ${err.message}`);
          }

        } catch (err) {
          this.logger.error(`[OUTER] Failed to process news ${news.id}: ${err.message}`);
        }
      }
      this.logger.log('News migration completed');
    } catch (error) {
      this.logger.error('[TOP] Failed to fetch news from API', error);
    }
  }
}