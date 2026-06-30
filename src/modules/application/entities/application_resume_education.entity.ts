import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { JobApplication } from './job-application.entity';
import { GraduationCategory, DegreeType } from '../enums/application.enum';

@Entity('job_application_educations')
export class JobEducationApp {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => JobApplication, (application) => application.educations, {
    onDelete: 'CASCADE',
    eager: true, 
  })
  application: JobApplication;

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
