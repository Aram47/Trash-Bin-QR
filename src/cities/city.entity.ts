import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Bin } from '../bins/bin.entity';

@Entity({ name: 'cities' })
export class City {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  name!: string;

  @Column({ nullable: true })
  region?: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  latitude?: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  longitude?: string;

  @OneToMany(() => Bin, (bin) => bin.city)
  bins!: Bin[];
}

