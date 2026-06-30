import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { JobApplication } from './job-application.entity';
import { JobApplicationDocumentStatus } from '../enums/application.enum';

@Entity('job_application_documents')
export class JobApplicationDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => JobApplication, (application) => application.documents, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'job_application_id' })
  jobApplication: JobApplication | null;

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
    enum: JobApplicationDocumentStatus,
    default: JobApplicationDocumentStatus.AWAIT_REVIEW,
  })
  confirmationResult: JobApplicationDocumentStatus;

  @CreateDateColumn()
  uploadedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
