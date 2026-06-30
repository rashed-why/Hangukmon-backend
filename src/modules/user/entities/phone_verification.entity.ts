import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { PhoneVerificationPurpose } from '../../common/enums/user.enum';

@Entity('phone_verifications')
export class PhoneVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.phoneVerifications, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  user: User;

  @Column()
  phone: string;

  @Column()
  otpCode: string;

  @Column()
  expiresAt: Date;

  @Column({ nullable: true })
  verifiedAt: Date;

  @Column({ type: 'enum', enum: PhoneVerificationPurpose })
  purpose: PhoneVerificationPurpose;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
