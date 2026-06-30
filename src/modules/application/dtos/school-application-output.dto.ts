import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import {
  SchoolApplicationDocumentType,
  SchoolApplicationStatus,
  StudentType,
} from '../enums/application.enum';
import { AdditionalDocumentDto } from './job-application-output.dto';
import { IsObjectWithI18n } from '../../common/helpers/validation.helpers';


export class JobAdditionalDocumentDto {
  @ApiProperty({ example: 'parentalConsentForm' })
  @IsObjectWithI18n()
  @Expose()
  newStudents?: AdditionalDocumentDto[];

  @ApiProperty()
  @IsObjectWithI18n()
  @Expose()
  transferStudents?: AdditionalDocumentDto[];
}
export class SchoolApplicationDocumentDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty({ enum: SchoolApplicationDocumentType })
  @Expose()
  documentType: SchoolApplicationDocumentType;

  @ApiProperty({ type: [String] })
  @Expose()
  fileUrls: string[];

  @ApiProperty({ nullable: true })
  @Expose()
  confirmationResult?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  reason?: string;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}

export class SchoolApplicationOutputDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty({ enum: SchoolApplicationStatus })
  @Expose()
  status: SchoolApplicationStatus;

  @ApiProperty({ nullable: true })
  @Expose()
  decisionDate?: Date;

  @ApiProperty()
  @Expose()
  note: string;

  @ApiProperty({ enum: StudentType })
  @Expose()
  studentType: StudentType;

  // ⬇️ Custom user profile full name
  @ApiProperty({ description: 'Full name of the user profile' })
  @Expose()
  @Transform(({ obj }) => obj.user?.profile?.full_name)
  fullName: string;

  // ⬇️ School ID
  @ApiProperty({ description: 'School ID' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.school?.id)
  schoolId: string;

  @ApiProperty({ description: 'Corporate ID' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.corporate?.id)
  corporateId: string;

  @ApiProperty({ description: 'Notice ID' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.id)
  noticeId: string;

  @ApiProperty({ description: 'Degree' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.degree)
  degree: string;

  // ⬇️ School Name
  @ApiProperty({ description: 'School name' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.school?.name)
  schoolName: string;

  @ApiProperty({ description: 'Corporate name' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.corporate?.name)
  corporateName: string;

  @ApiProperty({ description: 'Corporate Region' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.corporate?.region)
  corporateRegion: string;

  @ApiProperty({ description: 'School Region' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.school?.region)
  schoolRegion: string;

  @ApiProperty({ description: 'School Notice Title (default)' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.title)
  noticeTitle: string;

  @ApiProperty({ description: 'School Notice Title (English)' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.title_en)
  noticeTitleEn: string;

  @ApiProperty({ description: 'School Notice Title (Vietnamese)' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.title_vi)
  noticeTitleVi: string;

  @ApiProperty({ type: [String], description: 'School Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.image || [])
  noticeImages: string[];

  @ApiProperty({ description: 'Job Notice ID' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.id)
  jobNoticeId: string;

  @ApiProperty({ description: 'School Notice Title (default)' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.title)
  jobNoticeTitle: string;

  @ApiProperty({ description: 'School Notice Title (English)' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.title_en)
  jobNoticeTitleEn: string;

  @ApiProperty({ description: 'School Notice Title (Vietnamese)' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.title_vi)
  jobNoticeTitleVi: string;

  @ApiProperty({ type: [String], description: 'job Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.image || [])
  jobNoticeImages: string[];

  @ApiProperty({ type: [String], description: 'job Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.region)
  jobNoticeRegion: string;

  @ApiProperty({ type: [String], description: 'job Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.region)
  noticeRegion: string;

  @ApiProperty({ type: [String], description: 'job Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.deadlineStart)
  jobNoticeStart: string;

  @ApiProperty({ type: [String], description: 'job Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.deadlineEnd)
  jobNoticeEnd: string;

  @ApiProperty({ type: [String], description: 'job Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.deadlineStart)
  noticeStart: string;

  @ApiProperty({ type: [String], description: 'job Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.schoolNotice?.deadlineEnd)
  noticeEnd: string;

  @ApiProperty({ type: [String], description: 'School Images' })
  @Expose()
  @Transform(
    ({ obj }) =>
      obj.schoolNotice?.school?.images?.map((img) => img.imageUrl) || [],
  )
  schoolImages: string[];

  @ApiProperty({ type: [String], description: 'Corporate Images' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.corporate?.images || [])
  corporateImages: string[];

  @ApiProperty({ type: [SchoolApplicationDocumentDto] })
  @Expose()
  @Type(() => SchoolApplicationDocumentDto)
  @Transform(({ obj }) => obj.documents || [])
  documents: SchoolApplicationDocumentDto[];

  @ApiProperty({ type: [JobAdditionalDocumentDto] })
  @Type(() => JobAdditionalDocumentDto)
  @Expose()
  @IsObjectWithI18n()
  @Transform(({ obj }) => obj.schoolNotice?.additionalDocuments || [])
  additionalDocuments: JobAdditionalDocumentDto[];

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
