import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Scan } from './scan.entity';
import { CreateScanDto } from './dto/create-scan.dto';
import { BinsService } from '../bins/bins.service';
import { UsersService } from '../users/users.service';

const POINTS_PER_SCAN = 10;

@Injectable()
export class ScansService {
  constructor(
    @InjectRepository(Scan)
    private readonly scansRepository: Repository<Scan>,
    private readonly binsService: BinsService,
    private readonly usersService: UsersService,
  ) {}

  async create(userId: string, dto: CreateScanDto): Promise<Scan> {
    const bin = await this.binsService.findByQrCodeId(dto.qrCodeId);
    const user = await this.usersService.findById(userId);

    const scan = this.scansRepository.create({
      user,
      bin,
      wasteType: dto.wasteType,
      latitude: dto.latitude,
      longitude: dto.longitude,
      pointsAwarded: POINTS_PER_SCAN,
    });

    await this.usersService.addPoints(user.id, POINTS_PER_SCAN);

    return this.scansRepository.save(scan);
  }

  async countByBin(binId: string): Promise<number> {
    return this.scansRepository.count({ where: { bin: { id: binId } } });
  }
}

