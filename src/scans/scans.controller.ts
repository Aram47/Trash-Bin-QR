import {
  Controller,
  Post,
  Body,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ScansService } from './scans.service';
import { CreateScanDto } from './dto/create-scan.dto';
import { JwtPayload } from '../auth/jwt-payload.interface';

@ApiTags('scans')
@ApiBearerAuth('access-token')
@Controller('scans')
export class ScansController {
  constructor(private readonly scansService: ScansService) {}

  @Post()
  @ApiOperation({ summary: 'Создать скан QR-кода контейнера' })
  async create(@Req() req: Request, @Body() dto: CreateScanDto) {
    const user = req.user as JwtPayload | undefined;
    if (!user) {
      throw new UnauthorizedException('User is not authenticated');
    }
    return this.scansService.create(user.sub, dto);
  }
}
