export class NewsDTO {
  id: number;
  title: string;
  news_date?: string;
  location?: string;
  category?: string;
  startup_id: number;
  description?: string;

  constructor(partial: Partial<NewsDTO>) {
    Object.assign(this, partial);
  }
}