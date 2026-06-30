import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Resume } from './resume.entity';
import { EmploymentType } from '../enums/resume.enums';

@Entity('resume_careers')
export class ResumeCareer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Resume, (resume) => resume.careers, { onDelete: 'CASCADE' })
  resume: Resume;

  @Column({ default: false })
  isNewbie: boolean;

  @Column({ default: false })
  isCurrentlyEmployed: boolean;

  @Column({ type: 'varchar', length: 7, nullable: true })
  employmentYearAndMonth: string;

  @Column({ type: 'varchar', length: 7, nullable: true })
  retirementYearAndMonth: string;

  @Column()
  companyName: string;

  @Column()
  departmentAndPosition: string;

  @Column()
  annualSalary: string;

  @Column({ type: 'enum', enum: EmploymentType })
  employmentType: EmploymentType;

  @Column('text')
  details: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
