import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Investor } from '../entities/investor.entity';
import { InvestorDTO } from './investor.model';

@Injectable()
export class InvestorsService {
  constructor(
    @InjectRepository(Investor)
    private readonly investorRepository: Repository<Investor>,
  ) {}

  async findAll(): Promise<InvestorDTO[]> {
    const investors = await this.investorRepository.find();
    return investors.map((investor) => new InvestorDTO(investor));
  }

  async findOne(id: number): Promise<InvestorDTO> {
    const investor = await this.investorRepository.findOne({ where: { id } });
    if (!investor) {
      throw new Error(`Investor with ID ${id} not found`);
    }
    return new InvestorDTO(investor);
  }

  async create(data: Partial<InvestorDTO>): Promise<InvestorDTO> {
    const investor = this.investorRepository.create(data);
    const savedInvestor = await this.investorRepository.save(investor);
    return new InvestorDTO(savedInvestor);
  }

  async update(id: number, data: Partial<InvestorDTO>): Promise<InvestorDTO> {
    await this.investorRepository.update(id, data);
    const updatedInvestor = await this.findOne(id);
    return updatedInvestor;
  }

  async delete(id: number): Promise<void> {
    const investor = await this.investorRepository.findOne({ where: { id } });
    if (!investor) {
      throw new Error(`Investor with ID ${id} not found`);
    }
    const result = await this.investorRepository.delete(id);
    if (result.affected === 0) {
      throw new Error(`Failed to delete investor with ID ${id}`);
    }
  }
}