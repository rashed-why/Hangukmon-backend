// study-abroad-checklist.entity.ts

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

@Entity('study_abroad_checklists')
export class StudyAbroadChecklist {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ type: 'int', default: 0 })
  preparing_to_study_abroad_and_finding_information: number;

  @Column({ type: 'int', default: 0 })
  admission_application_and_acceptance: number;

  @Column({ type: 'int', default: 0 })
  visa_application_and_issuance: number;

  @Column({ type: 'int', default: 0 })
  entry_into_korea: number;

  @Column({ type: 'int', default: 0 })
  school_life: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
