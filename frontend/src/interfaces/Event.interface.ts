import { BaseEntity } from './BaseEntity.interface';

export interface Event extends BaseEntity {
  title: string;
  description: string;
  date: string;
  location: string;
  poster: string;
}
