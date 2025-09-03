export class StartupDTO {
  id: number;
  name: string;
  email: string;
  legal_status?: string;
  address?: string;
  phone?: string;
  sector?: string;
  maturity?: string;

  constructor(partial: Partial<StartupDTO>) {
    Object.assign(this, partial);
  }
}