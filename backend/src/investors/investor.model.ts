export class InvestorDTO {
  id: number;
  name: string;
  email: string;
  legal_status?: string;
  address?: string;
  phone?: string;
  created_at: string;
  description?: string;
  investor_type?: string;
  investment_focus?: string;

  constructor(partial: Partial<InvestorDTO>) {
    Object.assign(this, partial);
  }
}