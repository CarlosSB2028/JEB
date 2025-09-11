import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Unique, CreateDateColumn, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Startup } from './startup.entity';

@Entity('startup_engagement')
@Unique(['user', 'startup'])
export class StartupEngagement {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => Startup, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'startup_id' })
    startup: Startup;

    @Column({ type: 'text' })
    action: 'like' | 'dislike';

    @CreateDateColumn({ type: 'text' })
    created_at: string;
}
