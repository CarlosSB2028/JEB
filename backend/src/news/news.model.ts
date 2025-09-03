export class NewsDTO {
  id: number;
  title: string;
  news_date?: string;
  location?: string;
  category?: string;
  startupId: number;

  constructor(partial: Partial<NewsDTO>) {
    Object.assign(this, partial);
  }
}