import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Unique,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { SchoolNotice } from '../../school/entities/school_notice.entity';
import { SchoolApplicationDocument } from './school-application-document.entity';
import {
  SchoolApplicationStatus,
  StudentType,
} from '../enums/application.enum';

@Entity('school_applications')
@Unique(['user', 'schoolNotice'])
export class SchoolApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  email: string;

  @Column({ type: 'int' })
  yearOfBirth: number;

  @Column({ type: 'enum', enum: StudentType })
  studentType: StudentType;

  @ManyToOne(() => SchoolNotice, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'notice_id' })
  schoolNotice: SchoolNotice;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @Column({
    type: 'enum',
    enum: SchoolApplicationStatus,
    default: SchoolApplicationStatus.APPLICATION_COMPLETED,
  })
  status: SchoolApplicationStatus;

  @OneToMany(
    () => SchoolApplicationDocument,
    (document) => document.schoolApplication,
    { cascade: true },
  )
  documents: SchoolApplicationDocument[];

  @Column({ type: 'timestamp', nullable: true })
  decisionDate?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
