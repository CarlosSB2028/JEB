import { BaseEntity } from './BaseEntity.interface';

export interface News extends BaseEntity {
  title: string;
  summary: string;
  content: string;
  publication_date: string;
  image: string;
}
