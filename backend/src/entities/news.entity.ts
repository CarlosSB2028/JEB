import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Startup } from './startup.entity';

@Entity('news')
export class News {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  title: string;

  @Column({ type: 'text', nullable: true })
  news_date?: string;

  @Column({ type: 'text', nullable: true })
  location?: string;

  @Column({ type: 'text', nullable: true })
  category?: string;

  @Column({ type: 'int' })
  startup_id: number;

  @ManyToOne(() => Startup, (startup) => startup.news, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'startup_id' })
  startup: Startup;
}