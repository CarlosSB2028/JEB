import { BaseEntity } from './BaseEntity.interface';

import { Message } from "./Messages.interface";

export interface User extends BaseEntity {
  id: number;
  username: string;
  name?: string;
  email: string;
  password?: string;
  role: string;
  founderId?: number;
  investorId?: number;
  messages: Message[];
}