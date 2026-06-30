// corporate-checklist.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('corporate_checklists')
export class CorporateChecklist {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ type: 'int', default: 0 })
  determining_areas_and_seeking_information: number;

  @Column({ type: 'int', default: 0 })
  apply_for_public_notice_and_pass: number;

  @Column({ type: 'int', default: 0 })
  check_and_apply_for_suitable_visa: number;

  @Column({ type: 'int', default: 0 })
  entry_into_korea: number;

  @Column({ type: 'int', default: 0 })
  corporate_life: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
