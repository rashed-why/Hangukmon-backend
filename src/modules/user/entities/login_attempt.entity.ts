import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('login_attempts')
export class LoginAttempt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.loginAttempts, {
    onDelete: 'CASCADE',
  })
  user: User;

  @Column({ default: 0 })
  attemptCount: number;

  @Column({ nullable: true })
  lastAttemptAt: Date;

  @Column({ default: false })
  isLocked: boolean;

  @Column({ nullable: true })
  lockedUntil: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
