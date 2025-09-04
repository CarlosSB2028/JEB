export interface NewsItem {
  id: number;
  title: string;
  type: 'update' | 'fundraising' | 'event' | 'competition' | 'call';
  description: string;
  date: string;
  link?: string;
}
