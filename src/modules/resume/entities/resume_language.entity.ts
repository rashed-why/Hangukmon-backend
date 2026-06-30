import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Resume } from './resume.entity';

@Entity('resume_languages')
export class ResumeLanguage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Resume, (resume) => resume.languages, {
    onDelete: 'CASCADE',
  })
  resume: Resume;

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
