import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BinType } from '../bin-type.enum';

export class CreateBinDto {
  @ApiProperty({ example: 'Bin #1' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'city-uuid' })
  @IsString()
  cityId!: string;

  @ApiPropertyOptional({ example: '40.177200' })
  @IsOptional()
  @IsString()
  latitude?: string;

  @ApiPropertyOptional({ example: '44.503490' })
  @IsOptional()
  @IsString()
  longitude?: string;

  @ApiPropertyOptional({ enum: BinType, example: BinType.Mixed })
  @IsOptional()
  @IsEnum(BinType)
  type?: BinType;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

