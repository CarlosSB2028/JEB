import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Startup } from './startup.entity';

@Entity('founder')
export class Founder {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ type: 'text' })
	name: string;

	@Column({ name: 'startup_id', nullable: true })
	startup_id: number;

	@ManyToOne(() => Startup, (startup) => startup.founders, { onDelete: 'CASCADE' })
	@JoinColumn({ name: 'startup_id' })
	startup: Startup;
}