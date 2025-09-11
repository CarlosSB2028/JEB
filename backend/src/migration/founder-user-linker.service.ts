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
    console.log('Starting to link founder users...');

    const founderUsers = await this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: 'founder' })
      .andWhere('user.founder_id IS NULL')
      .getMany();

    console.log(`Found ${founderUsers.length} founder users without a linked Founder entity`);

    for (const user of founderUsers) {
      console.log(`Creating Founder entity for user ${user.id} (${user.name})`);

      const newFounder = this.founderRepository.create({
        name: user.name
      });

      const savedFounder = await this.founderRepository.save(newFounder);
      console.log(`Created Founder with ID ${savedFounder.id}`);

      user.founder = savedFounder;
      await this.userRepository.save(user);
      console.log(`Updated User ${user.id} with Founder ID ${savedFounder.id}`);
    }

    console.log('Completed linking founder users');
  }
}
