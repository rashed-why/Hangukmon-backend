import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { SchoolApplication } from './school-application.entity';
import { SchoolApplicationDocumentStatus } from '../enums/application.enum';

@Entity('school_application_documents')
export class SchoolApplicationDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SchoolApplication, (application) => application.documents, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'school_application_id' })
  schoolApplication: SchoolApplication | null;

  @Column()
  documentType: string;

  // ⬇️ Store multiple file URLs
  @Column({ type: 'simple-array', nullable: true })
  fileUrls: string[];

  // ⬇️ Optional reason for rejection or review
  @Column({ type: 'text', nullable: true })
  reason?: string;

  // ⬇️ Admin confirmation result (e.g., "pending", "approved", "rejected")
  @Column({
    type: 'enum',
    enum: SchoolApplicationDocumentStatus,
    default: SchoolApplicationDocumentStatus.AWAIT_REVIEW,
  })
  confirmationResult?: SchoolApplicationDocumentStatus;

  @CreateDateColumn()
  uploadedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
