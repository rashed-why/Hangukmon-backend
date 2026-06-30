import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { JobApplication } from './job-application.entity';

@Entity('job_application_certifications')
export class JobCertificationApp {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(
    () => JobApplication,
    (application) => application.certifications,
    {
      onDelete: 'CASCADE',
    },
  )
  application: JobApplication;

  @Column()
  awardedActivities: string;

  @Column()
  awardDetails: string;

  @Column()
  awardedDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
