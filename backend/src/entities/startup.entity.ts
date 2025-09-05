import { Entity, PrimaryGeneratedColumn, Column, Unique, OneToMany } from 'typeorm';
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

    @OneToMany(() => Founder, (founder) => founder.startup, { cascade: true })
    founders: Founder[];

    @OneToMany(() => News, (news) => news.startup, { cascade: true })
    news: News[];

    @OneToMany(() => NewsDetail, (newsDetail) => newsDetail.startup, { cascade: true })
    newsDetail: NewsDetail[];
}