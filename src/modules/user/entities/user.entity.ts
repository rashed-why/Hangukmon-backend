import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToOne,
} from 'typeorm';
import { UserAuth } from './user_auth.entity';
import { PhoneVerification } from './phone_verification.entity';
import { EmailVerification } from './email_verification.entity';
import { PasswordReset } from './password_reset.entity';
import { LoginAttempt } from './login_attempt.entity';
import { Resume } from '../../resume/entities/resume.entity';
import { StudyResume } from '../../resume/entities/resume_study_abroad.entity';
import { Corporate } from '../../corporate/entities/corporate.entity';
import { School } from '../../school/entities/school.entity';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';
import { SchoolNotice } from '../../school/entities/school_notice.entity';
import { UserProfile } from './user_profile.entity';
import { CorporateChecklist } from '../../checklist/entities/corporate-checklist.entity';
import { StudyAbroadChecklist } from '../../checklist/entities/study-abroad-checklist.entity';
import { JobApplication } from '../../application/entities/job-application.entity';
import { SchoolApplication } from '../../application/entities/school-application.entity';


import {
  ROLE,
  MembershipType,
  MembershipStatus,
  ProviderType,
} from '../../common/enums/user.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200, unique: true })
  adminId: string;

  @Column({
    type: 'enum',
    enum: MembershipStatus,
    default: MembershipStatus.NORMAL,
  })
  membershipStatus: MembershipStatus;

  @Column({ length: 200 })
  email: string;

  @Column({ length: 200, nullable: true })
  phone?: string;

  @Column({ nullable: true })
  password?: string;

  @Column({
    type: 'enum',
    enum: ROLE,
    array: true,
    default: [ROLE.USER],
  })
  roles: ROLE[];

  @Column({
    type: 'enum',
    enum: MembershipType,
    default: MembershipType.INDIVIDUAL,
  })
  membershipType: MembershipType;

  @Column({ default: true })
  agreeToAllTerms: boolean;

  @Column({ default: true })
  agreeToMarketing: boolean;

  @Column({ default: true })
  agreeToPersonalInfoUse: boolean;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ default: true })
  isDisabled: boolean;

  @Column({ type: 'enum', enum: ProviderType, default: ProviderType.LOCAL })
  providerType: ProviderType;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;

  @OneToOne(() => UserProfile, (profile) => profile.user, {
    cascade: true,
    eager: true,
  })
  @JoinColumn({ name: 'id', referencedColumnName: 'user_id' })
  profile: UserProfile;

  @OneToMany(() => UserAuth, (auth) => auth.user)
  authProviders: UserAuth[];

  @OneToMany(() => PhoneVerification, (pv) => pv.user)
  phoneVerifications: PhoneVerification[];

  @OneToMany(() => EmailVerification, (ev) => ev.user)
  emailVerifications: EmailVerification[];

  @OneToMany(() => PasswordReset, (pr) => pr.user)
  passwordResets: PasswordReset[];

  @OneToMany(() => LoginAttempt, (la) => la.user)
  loginAttempts: LoginAttempt[];

  @OneToMany(() => Resume, (resume) => resume.user)
  resumes: Resume;

  @OneToMany(() => StudyResume, (resume) => resume.user)
  studyResume: StudyResume;

  @OneToMany(() => Corporate, (corp) => corp.createdBy)
  corporates: Corporate[];

  @OneToMany(() => School, (school) => school.createdBy)
  schools: School[];

  @OneToMany(() => SchoolNotice, (notice) => notice.createdBy)
  schoolNotices: SchoolNotice[];

  @OneToMany(() => JobNotice, (notice) => notice.createdBy)
  jobNotices: JobNotice[];

  @OneToMany(() => SchoolApplication, (application) => application.user)
  schoolApplication: SchoolApplication[];

  @OneToOne(() => School, (school) => school.subscriber)
  subscribedSchool: School;

  @OneToOne(() => Corporate, (corporate) => corporate.subscriber)
  subscribedCorporate: Corporate;

  @OneToMany(() => JobApplication, (application) => application.user)
  jobApplication: JobApplication[];

  @OneToOne(() => StudyAbroadChecklist, (progress) => progress.user)
  studyAbroadChecklists: StudyAbroadChecklist[];

  @OneToOne(() => CorporateChecklist, (progress) => progress.user)
  corporateChecklists: CorporateChecklist[];

  // Memos are now attached to entities, not directly to users
  // The relationship is maintained through the memo entity itself
}
