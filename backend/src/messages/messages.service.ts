import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from '../entities/message.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepo: Repository<Message>,
  ) {}

  createMessage(data: { senderId: number; receiverId: number; content: string }) {
    const message = this.messageRepo.create({
      content: data.content,
      sender: { id: data.senderId } as any,
      receiver: { id: data.receiverId } as any,
    });
    return this.messageRepo.save(message);
  }

  findAll() {
    return this.messageRepo.find();
  }

  findOne(id: number) {
    return this.messageRepo.findOne({ where: { id } });
  }

  async findByUser(userId: number): Promise<Message[]> {
    return this.messageRepo.find({
      where: [
        { sender: { id: userId } },
        { receiver: { id: userId } },
      ],
      relations: ['sender', 'receiver'],
    });
  }

  update(id: number, data: Partial<Message>) {
    return this.messageRepo.update(id, data);
  }

  delete(id: number) {
    return this.messageRepo.delete(id);
  }
}
