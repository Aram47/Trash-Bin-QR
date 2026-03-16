import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateScanDto {
  @ApiProperty({ example: 'qr-code-uuid' })
  @IsString()
  qrCodeId!: string;

  @ApiPropertyOptional({ example: 'plastic' })
  @IsOptional()
  @IsString()
  wasteType?: string;

  @ApiPropertyOptional({ example: '40.177200' })
  @IsOptional()
  @IsString()
  latitude?: string;

  @ApiPropertyOptional({ example: '44.503490' })
  @IsOptional()
  @IsString()
  longitude?: string;
}

