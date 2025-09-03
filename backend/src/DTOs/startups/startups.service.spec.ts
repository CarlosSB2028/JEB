import { Test, TestingModule } from '@nestjs/testing';
import { StartupsService } from './startups.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Startup } from '../../entities/startup.entity';
import { Repository } from 'typeorm';

describe('StartupsService', () => {
  let service: StartupsService;
  let repository: Repository<Startup>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StartupsService,
        {
          provide: getRepositoryToken(Startup),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<StartupsService>(StartupsService);
    repository = module.get<Repository<Startup>>(getRepositoryToken(Startup));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Add more tests for findAll, findOne, create, update, and delete methods
});