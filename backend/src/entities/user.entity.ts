import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, RelationId } from 'typeorm';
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

  @ManyToOne(() => Founder, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'founder_id' })
  founder?: Founder;

  @RelationId((user: User) => user.founder)
  founderId?: number;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'investor_id' })
  investor?: User;

  @RelationId((u: User) => u.investor)
  investorId?: number;

  @OneToMany(() => Message, (message) => message.sender)
  sentMessages: Message[];

  @OneToMany(() => Message, (message) => message.receiver)
  receivedMessages: Message[];
}
