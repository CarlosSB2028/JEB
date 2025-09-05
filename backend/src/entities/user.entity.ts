import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Founder } from './founder.entity';
import { Investor } from './investor.entity';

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
}
