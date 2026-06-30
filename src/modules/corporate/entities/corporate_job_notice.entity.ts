import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Corporate } from './corporate.entity';
import { School } from '../../school/entities/school.entity';
import { User } from '../../user/entities/user.entity';
import {
  SituationEnum,
  ExposeEnum,
  JobNoticeTypeEnum,
} from '../enums/corporate.enums';
import { JobApplication } from '../../application/entities/job-application.entity';

@Entity('job_notices')
@Index(['region'])
export class JobNotice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Corporate, (corp) => corp.jobNotices, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  corporate: Corporate;

  @ManyToOne(() => School, (school) => school.jobNotices, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  school?: School;

  @Column({
    type: 'enum',
    enum: JobNoticeTypeEnum,
    default: JobNoticeTypeEnum.CORPORATE,
  })
  type: JobNoticeTypeEnum;

  // ---- Korean (Default) ----
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  intro: string;

  @Column('text')
  details: string;

  @Column({ type: 'text', nullable: true })
  requiredExperience: string;

  @Column({ type: 'text', nullable: true })
  requiredDocuments: string;

  @Column({ type: 'text', nullable: true })
  qualifications: string;

  @Column({ type: 'text', nullable: true })
  preferentialTreatments: string;

  @Column({ type: 'text', nullable: true })
  benefitsAndWelfare: string;

  @Column({ type: 'text', nullable: true })
  employmentSelection: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  // ---- English ----
  @Column({ type: 'varchar', length: 255, nullable: true })
  title_en: string;

  @Column({ type: 'text', nullable: true })
  intro_en: string;

  @Column({ type: 'text', nullable: true })
  requiredExperience_en: string;

  @Column('text', { nullable: true })
  details_en: string;

  @Column({ type: 'text', nullable: true })
  requiredDocuments_en: string;

  @Column({ type: 'text', nullable: true })
  qualifications_en: string;

  @Column({ type: 'text', nullable: true })
  preferentialTreatments_en: string;

  @Column({ type: 'text', nullable: true })
  benefitsAndWelfare_en: string;

  @Column({ type: 'text', nullable: true })
  employmentSelection_en: string;

  @Column({ type: 'text', nullable: true })
  address_en: string;

  // ---- Vietnamese ----
  @Column({ type: 'varchar', length: 255, nullable: true })
  title_vi: string;

  @Column({ type: 'text', nullable: true })
  intro_vi: string;

  @Column({ type: 'text', nullable: true })
  requiredExperience_vi: string;

  @Column('text', { nullable: true })
  details_vi: string;

  @Column({ type: 'text', nullable: true })
  requiredDocuments_vi: string;

  @Column({ type: 'text', nullable: true })
  qualifications_vi: string;

  @Column({ type: 'text', nullable: true })
  preferentialTreatments_vi: string;

  @Column({ type: 'text', nullable: true })
  benefitsAndWelfare_vi: string;

  @Column({ type: 'text', nullable: true })
  employmentSelection_vi: string;

  @Column({ type: 'text', nullable: true })
  address_vi: string;

  // ---- Other Fields ----

  @Column({
    type: 'text',
    nullable: true,
  })
  education: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  personalHistory: string;

  @Column({ type: 'text', array: true })
  occupation: string[];

  @Column()
  region: string;

  @Column({ default: 0 })
  viewCount: number;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  deadlineStart: Date;

  @Column({
    type: 'date',
    default: () => "CURRENT_DATE + INTERVAL '1 month'",
  })
  deadlineEnd: Date;

  @Column({ type: 'enum', enum: ExposeEnum, default: ExposeEnum.EXPOSE })
  expose: ExposeEnum;

  @Column({
    type: 'enum',
    enum: SituationEnum,
    default: SituationEnum.EXPECTED,
  })
  situation: SituationEnum;

  @Column({ type: 'simple-array', nullable: true })
  attachments: string[];

  @Column({ type: 'simple-array', nullable: true })
  documentationForms: string[];

  @Column({ type: 'simple-array', nullable: true })
  image: string[];

  @Column({ type: 'jsonb', nullable: true })
  additionalDocuments: { name: string; description: string }[];

  @ManyToOne(() => User)
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => JobApplication, (jobApplication) => jobApplication.jobNotice)
  applications: JobApplication[];
}
