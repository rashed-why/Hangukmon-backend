import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { JobApplication } from './job-application.entity';

@Entity('job_application_languages')
export class JobLanguageApp {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => JobApplication, (application) => application.languages, {
    onDelete: 'CASCADE',
    eager: true, 
  })
  application: JobApplication;

  @Column()
  languageName: string;

  @Column()
  proficiencyLevel: string;

  @Column()
  testDetails: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
