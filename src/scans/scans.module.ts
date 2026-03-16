import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Scan } from './scan.entity';
import { ScansService } from './scans.service';
import { ScansController } from './scans.controller';
import { BinsModule } from '../bins/bins.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Scan]), BinsModule, UsersModule],
  providers: [ScansService],
  controllers: [ScansController],
})
export class ScansModule {}

