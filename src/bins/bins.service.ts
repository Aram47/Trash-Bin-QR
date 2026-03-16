import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bin } from './bin.entity';
import { CreateBinDto } from './dto/create-bin.dto';
import { CitiesService } from '../cities/cities.service';
import { BinType } from './bin-type.enum';
import { randomUUID } from 'crypto';

@Injectable()
export class BinsService {
  constructor(
    @InjectRepository(Bin)
    private readonly binsRepository: Repository<Bin>,
    private readonly citiesService: CitiesService,
  ) {}

  async create(dto: CreateBinDto): Promise<Bin> {
    const city = await this.citiesService.findOne(dto.cityId);

    const bin = this.binsRepository.create({
      name: dto.name,
      city,
      latitude: dto.latitude,
      longitude: dto.longitude,
      type: dto.type ?? BinType.Mixed,
      isActive: dto.isActive ?? true,
      qrCodeId: randomUUID(),
    });

    return this.binsRepository.save(bin);
  }

  async findByQrCodeId(qrCodeId: string): Promise<Bin> {
    const bin = await this.binsRepository.findOne({ where: { qrCodeId } });
    if (!bin) {
      throw new NotFoundException('Bin not found');
    }
    return bin;
  }

  async findAll(): Promise<Bin[]> {
    return this.binsRepository.find();
  }
}

