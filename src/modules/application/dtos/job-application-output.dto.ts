import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { JobApplicationStatus } from '../enums/application.enum';
import { ResumeEducationOutputDto } from '../../resume/dtos/resume-education.dto';
import { ResumeCareerOutputDto } from '../../resume/dtos/resume-career.dto';
import { ResumeCertificationOutputDto } from '../../resume/dtos/resume-certification.dto';
import { ResumeLanguageOutputDto } from '../../resume/dtos/resume-language.dto';
import { IsStringWithI18n } from '../../common/helpers/validation.helpers';

export class JobApplicationDocumentDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  documentType: string;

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

export class AdditionalDocumentDto {
  @ApiProperty({ example: 'parentalConsentForm' })
  @IsStringWithI18n()
  @Expose()
  name: string;

  @ApiProperty()
  @IsStringWithI18n()
  @Expose()
  links: string[];
}

export class JobApplicationOutputDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  userId: string;

  @ApiProperty()
  @Expose()
  gender: string;

  @ApiProperty()
  @Expose()
  yearOfBirth: number;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty()
  @Expose()
  primaryOccupation: string;

  @ApiProperty({ required: false })
  @Expose()
  secondaryOccupation?: string;

  @ApiProperty()
  @Expose()
  jobsAndSkills: string;

  @ApiProperty()
  @Expose()
  desiredSalary: number;

  @ApiProperty()
  @Expose()
  note: string;

  @ApiProperty()
  @Expose()
  jobSeekerStatus: boolean;

  @ApiProperty()
  @Expose()
  resumeCompletion: number;

  @ApiProperty()
  @Expose()
  personalResume: string[];

  @ApiProperty()
  @Expose()
  selfIntroduction: string[];

  @ApiProperty()
  @Expose()
  portfolio: string[];

  @ApiProperty()
  @Expose()
  topikOrEnglishTranscript: string[];

  @ApiProperty()
  @Expose()
  relatedQualifications: string[];

  @ApiProperty()
  @Expose()
  koreanLangCourseCertAtDomesticUni: string[];

  @ApiProperty({ description: 'Corporate name' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.corporate?.name ?? '')
  corporateName: string;

  @ApiProperty({ description: 'Corporate ID' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.corporate?.id ?? '')
  corporateId: string;

  @ApiProperty({ description: 'Corporate Region' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.corporate?.region ?? '')
  corporateRegion: string;

  @ApiProperty({ description: 'Job Notice ID' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.id ?? '')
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
  @Transform(({ obj }) => obj.jobNotice?.deadlineStart)
  jobNoticeStart: string;

  @ApiProperty({ type: [String], description: 'job Notice Images' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.deadlineEnd)
  jobNoticeEnd: string;

  @ApiProperty({ type: [String], description: 'Corporate Images' })
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.corporate?.images || [])
  corporateImages: string[];

  @ApiProperty({ type: () => [ResumeEducationOutputDto], required: false })
  @Type(() => ResumeEducationOutputDto)
  @Expose()
  educations?: ResumeEducationOutputDto[];

  @ApiProperty({ type: () => [ResumeCareerOutputDto], required: false })
  @Type(() => ResumeCareerOutputDto)
  @Expose()
  careers?: ResumeCareerOutputDto[];

  @ApiProperty({ type: () => [ResumeCertificationOutputDto], required: false })
  @Type(() => ResumeCertificationOutputDto)
  @Expose()
  certifications?: ResumeCertificationOutputDto[];

  @ApiProperty({ type: () => [ResumeLanguageOutputDto], required: false })
  @Type(() => ResumeLanguageOutputDto)
  @Expose()
  languages?: ResumeLanguageOutputDto[];

  @ApiProperty({ enum: JobApplicationStatus })
  @Expose()
  status: JobApplicationStatus;

  @ApiProperty()
  @Type(() => AdditionalDocumentDto)
  @Expose()
  @Transform(({ obj }) => obj.jobNotice?.additionalDocuments || [])
  additionalDocuments: AdditionalDocumentDto[];

  @ApiProperty({ nullable: true })
  @Expose()
  decisionDate?: Date;

  @ApiProperty({ type: [JobApplicationDocumentDto] })
  @Expose()
  @Type(() => JobApplicationDocumentDto)
  @Transform(({ obj }) => obj.documents || [])
  documents: JobApplicationDocumentDto[];

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
