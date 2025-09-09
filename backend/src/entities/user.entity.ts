import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Founder } from './founder.entity';
import { Investor } from './investor.entity';
import { Message } from './message.entity';

@Entity('user')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text', unique: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  password?: string;

  @Column({ type: 'text' })
  role: string;

  @ManyToOne(() => Founder, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'founder_id' })
  founder?: Founder;

  @ManyToOne(() => Investor, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'investor_id' })
  investor?: Investor;

  @OneToMany(() => Message, (message) => message.sender)
  sentMessages: Message[];

  @OneToMany(() => Message, (message) => message.receiver)
  receivedMessages: Message[];
}
