import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Corporate } from '../../corporate/entities/corporate.entity';

@Entity('scrap_corporates')
@Unique(['user', 'corporate']) // Prevent duplicate scraps
export class ScrapCorporate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Corporate, { eager: true, onDelete: 'CASCADE' })
  corporate: Corporate;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
