import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
  Index,
  Column,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { SchoolNotice } from '../../school/entities/school_notice.entity';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';
import { ScrapNoticeType } from '../enums/scrap.enums';

@Entity('scrap_notices')
@Index(['user', 'noticeId', 'noticeType'], { unique: true })
export class ScrapNotice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  user: User;

  @Column({ type: 'uuid' })
  noticeId: string;

  @Column({
    type: 'enum',
    enum: ScrapNoticeType,
  })
  noticeType: ScrapNoticeType;

  @ManyToOne(() => SchoolNotice, { nullable: true, onDelete: 'CASCADE' })
  schoolNotice?: SchoolNotice;

  @ManyToOne(() => JobNotice, { nullable: true, onDelete: 'CASCADE' })
  corporateNotice?: JobNotice;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
