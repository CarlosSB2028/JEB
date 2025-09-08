import { BaseEntity } from './BaseEntity.interface';

export interface User extends BaseEntity {
  id: number;
  username: string;
  name?: string;
  email: string;
  password?: string;
  role: string;
  founder_id?: number;
  investor_id?: number;
}