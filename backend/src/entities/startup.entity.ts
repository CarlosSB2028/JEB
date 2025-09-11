import { Entity, PrimaryGeneratedColumn, Column, Unique, ManyToMany, OneToMany } from 'typeorm';
import { StartupEngagement } from './startup-engagement.entity';
import { Founder } from './founder.entity';
import { News } from './news.entity';
import { NewsDetail } from './newsDetail.entity';

@Entity('startup')
@Unique(['email'])
export class Startup {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text' })
    name: string;

    @Column({ type: 'text' })
    email: string;

    @Column({ type: 'text', nullable: true })
    legal_status?: string;

    @Column({ type: 'text', nullable: true })
    address?: string;

    @Column({ type: 'text', nullable: true })
    phone?: string;

    @Column({ type: 'text', nullable: true })
    sector?: string;

    @Column({ type: 'text', nullable: true })
    maturity?: string;

    @ManyToMany(() => Founder, (f) => f.startups, { cascade: false })
    founders: Founder[];

    @OneToMany(() => News, (news) => news.startup, { cascade: true })
    news: News[];

    @OneToMany(() => NewsDetail, (nd) => nd.startup, { cascade: true })
    newsDetail: NewsDetail[];

    @Column({ type: 'integer', default: 0 })
    views: number;

    @Column({ type: 'integer', default: 0 })
    likes: number;

    @Column({ type: 'integer', default: 0 })
    dislikes: number;

    @OneToMany(() => StartupEngagement, (eng) => eng.startup)
    engagements: StartupEngagement[];
}