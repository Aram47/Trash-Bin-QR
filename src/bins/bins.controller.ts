import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BinsService } from './bins.service';
import { CreateBinDto } from './dto/create-bin.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('bins')
@ApiBearerAuth('access-token')
@Controller('bins')
export class BinsController {
  constructor(private readonly binsService: BinsService) {}

  @Roles(Role.Admin)
  @Post()
  @ApiOperation({ summary: 'Создать контейнер' })
  @ApiOkResponse({ description: 'Созданный контейнер' })
  async create(@Body() dto: CreateBinDto) {
    return this.binsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить список контейнеров' })
  @ApiOkResponse({ description: 'Список контейнеров' })
  async findAll() {
    return this.binsService.findAll();
  }
}

