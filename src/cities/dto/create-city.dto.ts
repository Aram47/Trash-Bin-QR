import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCityDto {
  @ApiProperty({ example: 'Yerevan' })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ example: 'Ararat' })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({ example: '40.177200' })
  @IsOptional()
  @IsString()
  latitude?: string;

  @ApiPropertyOptional({ example: '44.503490' })
  @IsOptional()
  @IsString()
  longitude?: string;
}

