import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { ResumeEducation } from './resume_education.entity';
import { ResumeCareer } from './resume_career.entity';
import { ResumeCertification } from './resume_certification.entity';
import { ResumeLanguage } from './resume_language.entity';
import { SalaryType } from '../enums/resume.enums';

@Entity('resumes')
export class Resume {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.resumes, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  title: string;

  @Column()
  gender: string;

  @Column()
  yearOfBirth: number;

  @Column()
  email: string;

  @Column()
  primaryOccupation: string;

  @Column({ nullable: true })
  secondaryOccupation: string;

  @Column('text')
  jobsAndSkills: string;

  @Column({ nullable: true })
  desiredSalary?: number;

  @Column({
    type: 'enum',
    enum: SalaryType,
    nullable: false,
    default: SalaryType.DIRECT,
  })
  salaryType: SalaryType;

  @Column()
  jobSeekerScore: number;

  @Column({ default: false })
  jobSeekerStatus: boolean;

  // 4 URLs for each document type
  @Column({ type: 'simple-array', nullable: true })
  personalResume: string[];

  @Column({ type: 'simple-array', nullable: true })
  selfIntroduction: string[];

  @Column({ type: 'simple-array', nullable: true })
  portfolio: string[];

  @Column({ type: 'simple-array', nullable: true })
  topikOrEnglishTranscript: string[];

  @Column({ type: 'simple-array', nullable: true })
  relatedQualifications: string[];

  @Column({ type: 'simple-array', nullable: true })
  koreanLangCourseCertAtDomesticUni: string[];

  @Column({ type: 'simple-array', nullable: true })
  etc: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => ResumeEducation, (edu) => edu.resume)
  educations: ResumeEducation[];

  @OneToMany(() => ResumeCareer, (career) => career.resume)
  careers: ResumeCareer[];

  @OneToMany(() => ResumeCertification, (cert) => cert.resume)
  certifications: ResumeCertification[];

  @OneToMany(() => ResumeLanguage, (lang) => lang.resume)
  languages: ResumeLanguage[];
}
