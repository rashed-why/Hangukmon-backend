import { ApiProperty } from '@nestjs/swagger';
import { IsEnumWithI18n } from '../../common/helpers/validation.helpers';

export enum MediaUploadEntity {
  RESUME = 'resume',
  RESUME_STUDY = 'resume-study',
  SCHOOL = 'school',
  SCHOOL_NOTICE = 'school-notice',
  CORPORATE = 'corporate',
  CORPORATE_NOTICE = 'corporate-notice',
  PROFILE = 'profile-pictures',
  SCHOOL_APPLICATION = 'school-application',
  JOB_APPLICATION = 'job-application',
}

export enum MediaType {
  IMAGE = 'image',
  DOCUMENT = 'document',
}

export class UploadToS3Dto {
  @ApiProperty({ enum: MediaUploadEntity })
  @IsEnumWithI18n(MediaUploadEntity)
  entity: MediaUploadEntity;

  @ApiProperty({ enum: MediaType })
  @IsEnumWithI18n(MediaType)
  type: MediaType;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload files',
  })
  files: any;
}
