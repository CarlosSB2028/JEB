import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Founder } from './founder.entity';
import { Investor } from './investor.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  role: string;

  @ManyToOne(() => Founder, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'founder_id' })
  founder?: Founder;

  @ManyToOne(() => Investor, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'investor_id' })
  investor?: Investor;
}
