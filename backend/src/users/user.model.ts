export class UserDTO {
  id: number;
  name: string;
  email: string;
  role: string;
  founderId?: number;
  investorId?: number;

  constructor(partial: Partial<UserDTO>) {
    Object.assign(this, partial);
  }
}