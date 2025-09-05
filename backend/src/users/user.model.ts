import { MessageDTO } from "../messages/message.model";

export class UserDTO {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  founderId?: number;
  investorId?: number;
  messages?: MessageDTO[];

  constructor(partial: Partial<UserDTO>) {
    Object.assign(this, partial);
  }
}