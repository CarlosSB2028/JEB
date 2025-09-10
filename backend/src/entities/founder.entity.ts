import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable, OneToMany } from 'typeorm';
import { FounderDocument } from './founder-document.entity';
import { Startup } from './startup.entity';

@Entity('founder')
export class Founder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  name: string;

  @ManyToMany(() => Startup, (s) => s.founders, { cascade: false })
  @JoinTable({
    name: 'founder_startup',
    joinColumn: { name: 'founder_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'startup_id', referencedColumnName: 'id' },
  })
  startups: Startup[];

  @OneToMany(() => FounderDocument, (doc) => doc.founder, { cascade: true })
  documents: FounderDocument[];
}
