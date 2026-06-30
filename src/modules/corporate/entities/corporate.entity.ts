import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { JobNotice } from './corporate_job_notice.entity';

@Entity('corporates')
@Index(['region'])
export class Corporate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: false })
  name: string;

  @Column({ unique: false })
  name_en: string;

  @Column({ unique: false })
  name_vi: string;

  @Column('text')
  greetings: string;

  @Column('text')
  greetings_en: string;

  @Column('text')
  greetings_vi: string;

  @Column({ nullable: true })
  corporate_requirement: string;

  @Column({ nullable: true })
  corporate_requirement_en: string;

  @Column({ nullable: true })
  corporate_requirement_vi: string;

  @Column('text')
  address: string;

  @Column({ nullable: true })
  street?: string;

  @Column('text')
  address_en: string;

  @Column('text')
  address_vi: string;

  @Column('text')
  history: string;

  @Column('text')
  history_en: string;

  @Column('text')
  history_vi: string;

  @Column({ nullable: true })
  region?: string;

  @Column()
  phoneNumber: string;

  @Column({ nullable: true })
  homepage?: string;

  @Column({ nullable: true })
  numberOfEmployees?: string;

  @Column()
  representativeName: string;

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

  @Column({ type: 'simple-array', nullable: true })
  images: string[];

  @OneToMany(() => JobNotice, (job) => job.corporate)
  jobNotices: JobNotice[];
}
