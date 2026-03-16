import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { City } from '../cities/city.entity';
import { BinType } from './bin-type.enum';
import { Scan } from '../scans/scan.entity';

@Entity({ name: 'bins' })
export class Bin {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  qrCodeId!: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  latitude?: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  longitude?: string;

  @Column({ type: 'text', default: BinType.Mixed })
  type!: BinType;

  @Column({ default: true })
  isActive!: boolean;

  @ManyToOne(() => City, (city) => city.bins, { eager: true })
  city!: City;

  @OneToMany(() => Scan, (scan) => scan.bin)
  scans!: Scan[];
}

