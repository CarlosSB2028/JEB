export class NewsDetailDTO {
  id: number;
  title: string;
  description: string;
  news_date?: string;
  location?: string;
  category?: string;
  startupId: number;

  constructor(partial: Partial<NewsDetailDTO>) {
    Object.assign(this, partial);
  }
}