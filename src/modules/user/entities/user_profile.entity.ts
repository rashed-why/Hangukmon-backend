import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('user_profiles')
export class UserProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', unique: true })
  user_id: string;

  @OneToOne(() => User, (user) => user.profile, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ length: 150, nullable: true })
  phone: string;

  @Column({ length: 150 })
  full_name: string;

  @Column({ default: false })
  phone_verified: boolean;

  @Column({ default: false })
  email_verified: boolean;

  @Column({ length: 10, default: '82', nullable: true })
  country_code: string;

  @Column({ length: 10, default: 'KR', nullable: true })
  language_code: string;

  @Column({ length: 255, nullable: true })
  profile_image: string;

  @Column({
    type: 'jsonb',
    nullable: false,
    default: {
      application_completed: 0,
      document_supplication: 0,
      paper_work_passed: 0,
      final_pass: 0,
      failed: 0,
    },
  })
  study_abroad_support_status: {
    application_completed: number;
    document_supplication: number;
    paper_work_passed: number;
    final_pass: number;
    failed: number;
  };

  @Column({
    type: 'jsonb',
    nullable: false,
    default: {
      application_completed: 0,
      document_supplication: 0,
      paper_work_passed: 0,
      final_pass: 0,
      failed: 0,
    },
  })
  employment_support_status: {
    application_completed: number;
    document_supplication: number;
    paper_work_passed: number;
    final_pass: number;
    failed: number;
  };

  @Column({ type: 'int', default: 0 })
  resume_completion_rate: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
