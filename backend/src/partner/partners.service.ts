import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Partner } from '../entities/partner.entity';
import { PartnerDTO } from './partner.model';

@Injectable()
export class PartnersService {
  constructor(
    @InjectRepository(Partner)
    private readonly partnerRepository: Repository<Partner>,
  ) {}

  async findAll(): Promise<PartnerDTO[]> {
    const partners = await this.partnerRepository.find();
    return partners.map((partner) => new PartnerDTO(partner));
  }

  async findOne(id: number): Promise<PartnerDTO> {
    const partner = await this.partnerRepository.findOne({ where: { id } });
    if (!partner) {
      throw new Error(`Partner with ID ${id} not found`);
    }
    return new PartnerDTO(partner);
  }

  async create(data: Partial<PartnerDTO>): Promise<PartnerDTO> {
    const partner = this.partnerRepository.create(data);
    const savedPartner = await this.partnerRepository.save(partner);
    return new PartnerDTO(savedPartner);
  }

  async update(id: number, data: Partial<PartnerDTO>): Promise<PartnerDTO> {
    const partner = await this.partnerRepository.findOne({ where: { id } });
    if (!partner) {
      throw new Error(`Partner with ID ${id} not found`);
    }
    const updatedPartner = await this.partnerRepository.save({ ...partner, ...data });
    return new PartnerDTO(updatedPartner);
  }

  async delete(id: number): Promise<void> {
    const partner = await this.partnerRepository.findOne({ where: { id } });
    if (!partner) {
      throw new Error(`Partner with ID ${id} not found`);
    }
    const result = await this.partnerRepository.delete(id);
    if (result.affected === 0) {
      throw new Error(`Failed to delete Partner with ID ${id}`);
    }
  }
}