import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bin } from './bin.entity';
import { BinsService } from './bins.service';
import { BinsController } from './bins.controller';
import { CitiesModule } from '../cities/cities.module';

@Module({
  imports: [TypeOrmModule.forFeature([Bin]), CitiesModule],
  providers: [BinsService],
  controllers: [BinsController],
  exports: [BinsService],
})
export class BinsModule {}

