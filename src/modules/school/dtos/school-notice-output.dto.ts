import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  GraduationCategory,
  Specialities,
  DegreeType,
  ExposeEnum,
  SituationEnum,
} from '../enums/school.enums';
import { Expose, Transform } from 'class-transformer';
import { IsStringWithI18n } from '../../common/helpers/validation.helpers';
import { CorporateNoticeOutputDto } from '../../corporate/dtos/corporate-notice-output.dto';
export type MixedNoticeOutputDto =
  | SchoolNoticeOutputDto
  | CorporateNoticeOutputDto;

export class AdditionalDocumentDto {
  @ApiProperty({ example: 'parentalConsentForm' })
  @IsStringWithI18n()
  @Expose()
  name: string;

  @ApiProperty({ example: 'Must be signed by both parents' })
  @IsStringWithI18n()
  @Expose()
  description: string;
}

class AdditionalDocumentGroupDto {
  @ApiPropertyOptional({
    description: 'Documents required for new students',
    type: [AdditionalDocumentDto],
    example: [
      {
        name: 'parentalConsentForm',
        description: 'Must be signed by both parents',
      },
    ],
  })
  newStudents?: AdditionalDocumentDto[];

  @ApiPropertyOptional({
    description: 'Documents required for transfer students',
    type: [AdditionalDocumentDto],
    example: [
      {
        name: 'transferApproval',
        description: 'Must include current institution’s approval letter',
      },
    ],
  })
  transferStudents?: AdditionalDocumentDto[];
}

export class SchoolNoticeOutputDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty({ example: '9e7cb218-6f5a-47b3-8fc5-214dc876ad91' })
  @Expose()
  @Transform(({ obj }) => obj.school?.id)
  schoolId: string;

  @ApiProperty({ description: 'School Notice Title (Vietnamese)' })
  @Expose()
  @Transform(({ obj }) => obj.school?.name)
  schoolName: string;

  @ApiProperty({ type: [String], description: 'School Images' })
  @Expose()
  @Transform(({ obj }) => obj.school?.images?.map((img) => img.imageUrl) || [])
  schoolImages: string[];

  @ApiProperty({ description: 'School Notice Title (Vietnamese)' })
  @Expose()
  @Transform(({ obj }) => obj.school?.name_en)
  schoolName_en: string;

  @ApiProperty({ description: 'School Notice Title (Vietnamese)' })
  @Expose()
  @Transform(({ obj }) => obj.school?.name_vi)
  schoolName_vi: string;

  // ---- Korean (Default) ----
  @ApiProperty()
  @Expose()
  title: string;

  @ApiProperty()
  @Expose()
  details: string;

  @ApiProperty({ nullable: true })
  @Expose()
  requiredDocuments?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  qualifications?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  preferentialTreatments?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  benefitsAndWelfare?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  studyAbroadSelection?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  address?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  street?: string;

  // ---- English ----
  @ApiProperty({ nullable: true })
  @Expose()
  title_en?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  details_en?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  requiredDocuments_en?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  qualifications_en?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  preferentialTreatments_en?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  benefitsAndWelfare_en?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  studyAbroadSelection_en?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  address_en?: string;

  // ---- Vietnamese ----
  @ApiProperty({ nullable: true })
  @Expose()
  title_vi?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  details_vi?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  requiredDocuments_vi?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  qualifications_vi?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  preferentialTreatments_vi?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  benefitsAndWelfare_vi?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  studyAbroadSelection_vi?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  address_vi?: string;

  @Expose()
  @Transform(({ value }) => ({
    key: value,
    label: GraduationCategory[value],
  }))
  education: { key: GraduationCategory; label: string };

  @Expose()
  @Transform(({ value }) => ({
    key: value,
    label: DegreeType[value],
  }))
  degree: { key: DegreeType; label: string };

  @Expose()
  @Transform(({ value }) => ({
    key: value,
    label: Specialities[value],
  }))
  specialities: { key: Specialities; label: string };

  @Expose()
  @Transform(({ value }) => ({
    key: value,
    label: ExposeEnum[value],
  }))
  expose: { key: ExposeEnum; label: string };

  @Expose()
  @Transform(({ value }) => ({
    key: value,
    label: SituationEnum[value],
  }))
  situation: { key: SituationEnum; label: string };

  @ApiProperty({ required: true })
  @Expose()
  region: string;

  @ApiPropertyOptional({
    type: AdditionalDocumentGroupDto,
    description:
      'An object grouping additional required documents by student type (new or transfer).',
  })
  @Expose()
  additionalDocuments?: AdditionalDocumentGroupDto;

  // ---- Deadline ----
  @ApiProperty()
  @Expose()
  deadlineStart: Date;

  @ApiProperty()
  @Expose()
  deadlineEnd: Date;

  // ---- Attachments ----
  @ApiProperty({ type: [String], nullable: true })
  @Expose()
  attachments?: string[];

  @ApiProperty({ type: [String], nullable: true })
  @Expose()
  documentationForms?: string[];

  @ApiProperty({ type: [String], nullable: true })
  @Expose()
  image?: string[];

  @ApiProperty()
  @Expose()
  viewCount?: number;

  @ApiProperty()
  @Expose()
  scrap?: boolean;

  // ---- Timestamps ----
  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;

  @ApiProperty({ type: Number, description: 'Number of applications' })
  @Expose()
  @Transform(({ obj }) => obj.applications?.length || 0)
  totalApplicationCount: number;

}
