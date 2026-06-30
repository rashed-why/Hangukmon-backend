import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { JobApplication } from './job-application.entity';
import { EmploymentType } from '../enums/application.enum';

@Entity('job_application_careers')
export class JobCareerApp {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => JobApplication, (application) => application.careers, {
    onDelete: 'CASCADE',
  })
  application: JobApplication;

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
