export class EventDTO {
  id: number;
  name: string;
  dates?: string;
  location?: string;
  description?: string;
  event_type?: string;
  target_audience?: string;

  constructor(partial: Partial<EventDTO>) {
    Object.assign(this, partial);
  }
}