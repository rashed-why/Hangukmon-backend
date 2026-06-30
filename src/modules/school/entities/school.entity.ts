import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { SchoolImage } from './school_image.entity';
import { SchoolNotice } from './school_notice.entity';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';

@Entity('schools')
@Index(['region'])
export class School {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  name_en?: string;

  @Column({ nullable: true })
  name_vi?: string;

  @Column({ nullable: true })
  school_requirement: string;

  @Column({ nullable: true })
  school_requirement_en: string;

  @Column({ nullable: true })
  school_requirement_vi: string;

  @Column()
  region: string;

  @Column('text')
  introduction: string;

  @Column('text')
  introduction_en?: string;

  @Column('text')
  introduction_vi?: string;

  @Column()
  address: string;

  @Column({ nullable: true })
  street: string;

  @Column()
  phoneNumber: string;

  @Column({ nullable: true })
  websiteUrl?: string;

  @Column()
  popularDepartments: string;

  @Column()
  popularDepartments_en?: string;

  @Column()
  popularDepartments_vi?: string;

  @Column('text')
  characteristics: string;

  @Column('text')
  characteristics_en?: string;

  @Column('text')
  characteristics_vi?: string;

  @Column()
  employmentRate: string;

  @Column()
  freshmanCompetitionRate: string;

  @Column('int', { nullable: true })
  numberOfRecruits?: number | null;

  @Column('int', { nullable: true })
  numberOfApplicants?: number | null;

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'createdBy' })
  createdBy: User;

  @ManyToOne(() => User, { eager: true, onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'subscriberId' })
  subscriber?: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => SchoolImage, (image) => image.school)
  images: SchoolImage[];

  @OneToMany(() => SchoolNotice, (notice) => notice.school)
  notices: SchoolNotice[];

  @OneToMany(() => JobNotice, (job) => job.school)
  jobNotices: JobNotice[];

  // These are not persisted columns, just runtime-mapped properties.
  schoolNoticeCount?: number;
  jobNoticeCount?: number;
}
