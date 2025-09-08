import { BaseEntity } from './BaseEntity.interface';

export interface Startup extends BaseEntity {
  name: string;
  description: string;
  email: string;
  website: string;
  logo: string;
  industry: string;
  founding_date: string;
  funds_raised: number;
  legal_status: string;
  address: string;
  phone: string;
}
