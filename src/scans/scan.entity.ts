import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Bin } from '../bins/bin.entity';

@Entity({ name: 'scans' })
export class Scan {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { eager: true })
  user!: User;

  @ManyToOne(() => Bin, (bin) => bin.scans, { eager: true })
  bin!: Bin;

  @Column({ nullable: true })
  wasteType?: string;

  @Column({ type: 'int', default: 0 })
  pointsAwarded!: number;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  latitude?: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  longitude?: string;

  @CreateDateColumn()
  createdAt!: Date;
}

