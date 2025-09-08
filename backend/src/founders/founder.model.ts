export class FounderDTO {
  id: number;
  name: string;
  startupId: number | null;
  startupIds?: number[];

  constructor(partial: Partial<FounderDTO>) {
    Object.assign(this, partial);
  }
}