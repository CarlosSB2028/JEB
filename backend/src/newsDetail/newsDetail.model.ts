export class NewsDetailDTO {
  id: number;
  title: string;
  description: string;
  news_date?: string;
  location?: string;
  category?: string;
  startup_id?: number;

  constructor(partial: Partial<NewsDetailDTO & { startup?: { id: number } }>) {
    Object.assign(this, partial);
    if (this.startup_id == null && (partial as any)?.startup?.id != null) {
      this.startup_id = (partial as any).startup.id;
    }
  }
}