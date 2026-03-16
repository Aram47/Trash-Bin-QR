import { Controller, Get, Post, Body } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CitiesService } from './cities.service';
import { CreateCityDto } from './dto/create-city.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('cities')
@ApiBearerAuth('access-token')
@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Roles(Role.Admin)
  @Post()
  @ApiOperation({ summary: 'Создать город' })
  @ApiOkResponse({ description: 'Созданный город' })
  async create(@Body() dto: CreateCityDto) {
    return this.citiesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить список городов' })
  @ApiOkResponse({ description: 'Список городов' })
  async findAll() {
    return this.citiesService.findAll();
  }
}
