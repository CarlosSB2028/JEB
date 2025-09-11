import { BaseEntity } from './BaseEntity.interface';

export interface Startup extends BaseEntity {
  name: string;
  email: string;
  legal_status: string;
  address: string;
  phone: string;
  sector: string;
  maturity: string;
}
