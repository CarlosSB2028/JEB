import { Controller, Get, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Founder } from '../entities/founder.entity';

@Controller('founders')
export class FounderOpportunitiesController {
  constructor(
    @InjectRepository(Founder)
    private foundersRepository: Repository<Founder>,
  ) {}

  @Get(':id/investor-matches')
  async getInvestorMatches(@Param('id') founderId: number) {
    return [
      {
        id: 1,
        investor_name: 'Tech Ventures Capital',
        investment_focus: 'Software & Technology',
        investor_type: 'Venture Capital',
        match_score: 85
      },
      {
        id: 2,
        investor_name: 'Green Energy Fund',
        investment_focus: 'Renewable Energy',
        investor_type: 'Angel Investor',
        match_score: 72
      },
      {
        id: 3,
        investor_name: 'Health Innovation Partners',
        investment_focus: 'Healthcare & Biotech',
        investor_type: 'Corporate Investor',
        match_score: 68
      }
    ];
  }
}
