import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Unique,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';
import { JobApplicationDocument } from './job-application-document.entity';
import { JobApplicationStatus } from '../enums/application.enum';
import { JobEducationApp } from './application_resume_education.entity';
import { JobCareerApp } from './application_resume_career.entity';
import { JobCertificationApp } from './application_resume_certification.entity';
import { JobLanguageApp } from './application_resume_language.entity';

@Entity('job_applications')
@Unique(['user', 'jobNotice'])
export class JobApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  gender: string;

  @Column()
  yearOfBirth: number;

  @Column()
  email: string;

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  primaryOccupation: string;

  @Column({ nullable: true })
  secondaryOccupation: string;

  @Column('text')
  jobsAndSkills: string;

  @Column()
  desiredSalary: number;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @OneToMany(() => JobEducationApp, (edu) => edu.application)
  educations: JobEducationApp[];

  @OneToMany(() => JobCareerApp, (career) => career.application)
  careers: JobCareerApp[];

  @OneToMany(() => JobCertificationApp, (cert) => cert.application)
  certifications: JobCertificationApp[];

  @OneToMany(() => JobLanguageApp, (lang) => lang.application)
  languages: JobLanguageApp[];

  @ManyToOne(() => JobNotice, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'notice_id' })
  jobNotice: JobNotice;

  @Column({
    type: 'enum',
    enum: JobApplicationStatus,
    default: JobApplicationStatus.APPLICATION_COMPLETED,
  })
  status: JobApplicationStatus;

  @OneToMany(
    () => JobApplicationDocument,
    (document) => document.jobApplication,
    { cascade: true },
  )
  documents: JobApplicationDocument[];

  @Column({ type: 'timestamp', nullable: true })
  decisionDate?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
