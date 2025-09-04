export interface Event {
  id: number;
  name: string;
  dates: string;
  description: string;
  location?: string;
  event_type?: string;
  target_audience?: string;
}
