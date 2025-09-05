export class MessageDTO {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  timestamp: Date;

  constructor(partial: Partial<MessageDTO>) {
    Object.assign(this, partial);
  }
}