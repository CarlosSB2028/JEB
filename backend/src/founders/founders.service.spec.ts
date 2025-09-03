import { Test, TestingModule } from '@nestjs/testing';
import { FoundersService } from './founders.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Founder } from '../entities/founder.entity';
import { Repository } from 'typeorm';

describe('FoundersService', () => {
  let service: FoundersService;
  let repository: Repository<Founder>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FoundersService,
        {
          provide: getRepositoryToken(Founder),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<FoundersService>(FoundersService);
    repository = module.get<Repository<Founder>>(getRepositoryToken(Founder));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Add more tests for findAll, findOne, create, update, and delete methods
});