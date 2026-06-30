import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { StudentType } from '../enums/resume.enums';

@Entity('study_resumes')
export class StudyResume {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.resumes, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  email: string;

  @Column({ nullable: true, default: 'male' })
  gender: string;

  @Column({ type: 'int' })
  yearOfBirth: number;

  @Column({ type: 'enum', enum: StudentType })
  studentType: StudentType;

  // 4 URLs for each document type
  @Column({ type: 'simple-array', nullable: true })
  proofOfUniversityAttendance: string[];

  @Column({ type: 'simple-array', nullable: true })
  universityTranscript: string[];

  @Column({ type: 'simple-array', nullable: true })
  certOfForeignNationalityFather: string[];

  @Column({ type: 'simple-array', nullable: true })
  applicationForAdmission: string[];

  @Column({ type: 'simple-array', nullable: true })
  selfIntroduction: string[];

  @Column({ type: 'simple-array', nullable: true })
  academicConsentForm: string[];

  @Column({ type: 'simple-array', nullable: true })
  highSchoolGraduationCert: string[];

  @Column({ type: 'simple-array', nullable: true })
  highSchoolTranscript: string[];

  @Column({ type: 'simple-array', nullable: true })
  certOfForeignNationalityMother: string[];

  @Column({ type: 'simple-array', nullable: true })
  certOfForeignNationalityApplicant: string[];

  @Column({ type: 'simple-array', nullable: true })
  certOfFamilyRelationship: string[];

  @Column({ type: 'simple-array', nullable: true })
  copyOfAlienRegCard: string[];

  @Column({ type: 'simple-array', nullable: true })
  topikOrEnglishTranscript: string[];

  @Column({ type: 'simple-array', nullable: true })
  bankStatement: string[];

  @Column({ type: 'simple-array', nullable: true })
  koreanLangCourseCertAtDomesticUni: string[];

  @Column({ type: 'simple-array', nullable: true })
  etc: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
