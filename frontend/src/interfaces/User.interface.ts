import { Message } from "./Messages.interface";

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  founderId: number;
  investorId: number;
  messages: Message[];
}