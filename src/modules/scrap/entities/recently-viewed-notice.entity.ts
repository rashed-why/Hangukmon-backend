import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { SchoolNotice } from '../../school/entities/school_notice.entity';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';
import { ScrapNoticeType } from '../enums/scrap.enums';

@Entity('recently_viewed_notices')
@Unique(['user', 'noticeId', 'noticeType'])
export class RecentlyViewedNotice {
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

  @Column({ default: false })
  scrap: boolean;

  @CreateDateColumn()
  viewedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
