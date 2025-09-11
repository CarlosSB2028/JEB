import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { User } from '../entities/user.entity';
import { Founder } from '../entities/founder.entity';

@Injectable()
export class FounderUserLinkerService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Founder)
    private readonly founderRepository: Repository<Founder>,
  ) {}

  async linkFounderUsers() {

    const founderUsers = await this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: 'founder' })
      .andWhere('user.founder_id IS NULL')
      .getMany();


    for (const user of founderUsers) {

      const newFounder = this.founderRepository.create({
        name: user.name
      });

      const savedFounder = await this.founderRepository.save(newFounder);

      user.founder = savedFounder;
      await this.userRepository.save(user);
    }

  }
}
