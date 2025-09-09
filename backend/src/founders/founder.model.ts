export class FounderDTO {
  id: number;
  name: string;
  startup_id: number | null;
  startup_ids?: number[];

  constructor(partial: Partial<FounderDTO>) {
    Object.assign(this, partial);
  }
}