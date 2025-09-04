// import { Injectable, Logger } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import axios from 'axios';
// import { NewsDetailsService } from '../newsDetail/newsDetails.service';
// import { NewsDetailDTO } from '../newsDetail/newsDetail.model';

// @Injectable()
// export class NewsDetailMigrationService {
//   private readonly logger = new Logger(NewsDetailMigrationService.name);

//   constructor(
//     private readonly configService: ConfigService,
//     private readonly newsDetailsService: NewsDetailsService,
//   ) {}

//   async migrateNewsDetails(): Promise<void> {
//     console.log('Migration started');
//     const apiUrl = this.configService.get<string>('JEB_API_URL');
//     const apiKey = this.configService.get<string>('JEB_API_KEY');
//     try {
//       // Get all news from your database
//       const allNews = await this.newsDetailsService.findAll();

//       for (const news of allNews) {
//         try {
//           // Fetch news detail from API
//           const response = await axios.get(`${apiUrl}/news/${news.id}`, {
//             headers: {
//               'X-Group-Authorization': apiKey || '',
//             },
//           });
//           const newsDetail = response.data as NewsDetailDTO;

//           // Upsert news detail
//           const existing = await this.newsDetailsService.findOne(newsDetail.id);
//           if (existing) {
//             await this.newsDetailsService.update(existing.id, newsDetail);
//           } else {
//             await this.newsDetailsService.create(newsDetail);
//           }
//         } catch (err) {
//           this.logger.error(`Failed to process news detail for news ${news.id}: ${err.message}`);
//         }
//       }
//       this.logger.log('News detail migration completed');
//     } catch (error) {
//       this.logger.error('Failed to fetch news from database', error);
//     }
//   }
// }