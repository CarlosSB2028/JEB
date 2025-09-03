export class PartnerDTO {
  id: number;
  name: string;
  email: string;
  legal_status?: string;
  address?: string;
  phone?: string;
  created_at: string;
  description?: string;
  partnership_type?: string;

  constructor(partial: Partial<PartnerDTO>) {
    Object.assign(this, partial);
  }
}