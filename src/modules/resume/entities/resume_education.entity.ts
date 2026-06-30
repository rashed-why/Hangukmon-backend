import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Resume } from './resume.entity';
import { GraduationCategory, DegreeType } from '../enums/resume.enums';

@Entity('resume_educations')
export class ResumeEducation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Resume, (resume) => resume.educations, {
    onDelete: 'CASCADE',
  })
  resume: Resume;

  @Column()
  isCurrent: boolean;

  @Column({ type: 'varchar', length: 7 }) // Example: '2020-09'
  admissionYear: string;

  @Column({ type: 'varchar', length: 7 }) // Example: '2024-06'
  graduationYear: string;

  @Column()
  schoolName: string;

  @Column()
  majorsAndDegrees: string;

  @Column({ type: 'enum', enum: GraduationCategory })
  graduationCategory: GraduationCategory;

  @Column({ type: 'enum', enum: DegreeType, nullable: true })
  degree?: DegreeType;

  @Column('text')
  activityDetails: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
