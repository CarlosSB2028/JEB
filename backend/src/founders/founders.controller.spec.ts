import { Test, TestingModule } from '@nestjs/testing';
import { FoundersController } from './founders.controller';
import { FoundersService } from './founders.service';

describe('FoundersController', () => {
  let controller: FoundersController;
  let service: FoundersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FoundersController],
      providers: [
        {
          provide: FoundersService,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<FoundersController>(FoundersController);
    service = module.get<FoundersService>(FoundersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // Add more tests for each controller method
});