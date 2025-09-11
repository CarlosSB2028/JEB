import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Founder } from './founder.entity';

@Entity('founder_document')
export class FounderDocument {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  type: string;

  @Column()
  path: string;

  @CreateDateColumn()
  uploadDate: Date;

  @ManyToOne(() => Founder, (founder) => founder.documents, { onDelete: 'CASCADE' })
  founder: Founder;
}
