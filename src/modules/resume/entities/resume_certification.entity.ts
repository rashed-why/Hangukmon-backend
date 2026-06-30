import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Resume } from './resume.entity';

@Entity('resume_certifications')
export class ResumeCertification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Resume, (resume) => resume.certifications, {
    onDelete: 'CASCADE',
  })
  resume: Resume;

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
