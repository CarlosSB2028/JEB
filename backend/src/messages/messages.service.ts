import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Message } from '../entities/message.entity';
import { User } from 'src/entities/user.entity';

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

  async getConversationPartners(userId: number): Promise<User[]> {
    const sentMessages = await this.messageRepo
      .createQueryBuilder('message')
      .select('DISTINCT message.receiverId', 'partnerId')
      .where('message.senderId = :userId', { userId })
      .getRawMany();

    const receivedMessages = await this.messageRepo
      .createQueryBuilder('message')
      .select('DISTINCT message.senderId', 'partnerId')
      .where('message.receiverId = :userId', { userId })
      .getRawMany();

    const partnerIds = new Set<number>();
    sentMessages.forEach(msg => partnerIds.add(msg.partnerId));
    receivedMessages.forEach(msg => partnerIds.add(msg.partnerId));

    if (partnerIds.size === 0) return [];
    const users = await this.messageRepo.manager
      .getRepository(User)
      .findBy({
      id: In(Array.from(partnerIds)),
      });

    return users;
  }

  async getLastMessageBetweenUsers(userId1: number, userId2: number): Promise<Message | null> {
    return this.messageRepo.findOne({
      where: [
        { sender: { id: userId1 }, receiver: { id: userId2 } },
        { sender: { id: userId2 }, receiver: { id: userId1 } },
      ],
      relations: ['sender', 'receiver'],
      order: { createdAt: 'DESC' },
    });
  }

  async getConversation(userId1: number, userId2: number): Promise<Message[]> {
    return this.messageRepo.find({
      where: [
        { sender: { id: userId1 }, receiver: { id: userId2 } },
        { sender: { id: userId2 }, receiver: { id: userId1 } },
      ],
      relations: ['sender', 'receiver'],
      order: { createdAt: 'ASC' },
    });
  }

  update(id: number, data: Partial<Message>) {
    return this.messageRepo.update(id, data);
  }

  delete(id: number) {
    return this.messageRepo.delete(id);
  }
}
