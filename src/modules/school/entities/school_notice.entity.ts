import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { School } from './school.entity';
import { ExposeEnum } from '../enums/school.enums';
import { SituationEnum, Specialities } from '../enums/school.enums';
import { User } from '../../user/entities/user.entity';
import { SchoolApplication } from '../../application/entities/school-application.entity';

@Entity('school_notices')
@Index(['region'])
export class SchoolNotice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => School, (school) => school.notices, {
    eager: true,
    onDelete: 'CASCADE',
  })
  school: School;

  // ---- Korean (Default) ----
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  details: string;

  @Column({ type: 'text', nullable: true })
  requiredDocuments: string;

  @Column({ type: 'text', nullable: true })
  qualifications: string;

  @Column({ type: 'text', nullable: true })
  preferentialTreatments: string;

  @Column({ type: 'text', nullable: true })
  benefitsAndWelfare: string;

  @Column({ type: 'text', nullable: true })
  studyAbroadSelection: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ type: 'text', nullable: true })
  street: string;

  // ---- English ----
  @Column({ type: 'varchar', length: 255, nullable: true })
  title_en: string;

  @Column({ type: 'text', nullable: true })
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
  studyAbroadSelection_en: string;

  @Column({ type: 'text', nullable: true })
  address_en: string;

  // ---- Vietnamese ----
  @Column({ type: 'varchar', length: 255, nullable: true })
  title_vi: string;

  @Column({ type: 'text', nullable: true })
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
  studyAbroadSelection_vi: string;

  @Column({ type: 'text', nullable: true })
  address_vi: string;

  // ---- Other Fields ----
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
  image: string[];

  @Column({ type: 'simple-array', nullable: true })
  documentationForms: string[];

  @Column({ default: 0 })
  viewCount: number;

  @Column({
    type: 'text',
  })
  education: string;

  @Column({
    type: 'text',
  })
  degree: string;

  @Column({
    type: 'enum',
    enum: Specialities,
    array: true,
    default: [Specialities.AGRICULTURE_FOOD],
  })
  specialities: Specialities[];

  @Column({ type: 'text', default: 'seoul', nullable: false })
  region: string;

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  additionalDocuments: {
    newStudents: { name: string; description: string }[];
    transferStudents: { name: string; description: string }[];
  };

  @ManyToOne(() => User)
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(
    () => SchoolApplication,
    (schoolApplication) => schoolApplication.schoolNotice,
  )
  applications: SchoolApplication[];
}
