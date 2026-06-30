import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import {
  PersonalHistory,
  GraduationCategory,
  Occupation,
  SituationEnum,
  ExposeEnum,
} from '../enums/corporate.enums';
import { IsStringWithI18n } from '../../common/helpers/validation.helpers';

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

export class CorporateNoticeOutputDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiPropertyOptional({ example: '9e7cb218-6f5a-47b3-8fc5-214dc876ad91' })
  @Expose()
  @Transform(({ obj }) => obj.corporate?.id)
  corporateId: string;

  @ApiPropertyOptional()
  @Expose()
  @Transform(({ obj }) => obj.corporate?.name)
  corporateName: string;

  @ApiPropertyOptional()
  @Expose()
  @Transform(({ obj }) => obj.corporate?.name_en)
  corporateName_en: string;

  @ApiPropertyOptional()
  @Expose()
  @Transform(({ obj }) => obj.corporate?.name_vi)
  corporateName_vi: string;

  @ApiProperty({ type: [String], description: 'School Images' })
  @Expose()
  @Transform(({ obj }) => obj.corporate?.images)
  corporateImages: string[];

  @ApiPropertyOptional({ example: '9e7cb218-6f5a-47b3-8fc5-214dc876ad91' })
  @Expose()
  @Transform(({ obj }) => obj.school?.id)
  schoolId: string;

  @ApiPropertyOptional()
  @Expose()
  @Transform(({ obj }) => obj.school?.name)
  schoolName: string;

  @ApiPropertyOptional()
  @Expose()
  @Transform(({ obj }) => obj.school?.name_en)
  schoolName_en: string;

  @ApiPropertyOptional()
  @Expose()
  @Transform(({ obj }) => obj.school?.name_vi)
  schoolName_vi: string;

  @ApiProperty({ type: [String], description: 'School Images' })
  @Expose()
  @Transform(({ obj }) => obj.school?.images?.map((img) => img.imageUrl) || [])
  schoolImages: string[];

  // ---- Korean (Default) ----
  @ApiProperty()
  @Expose()
  title: string;

  @ApiProperty()
  @Expose()
  intro: string;

  @ApiProperty()
  @Expose()
  details: string;

  @ApiPropertyOptional()
  @Expose()
  requiredExperience?: string;

  @ApiPropertyOptional()
  @Expose()
  requiredDocuments?: string;

  @ApiPropertyOptional()
  @Expose()
  qualifications?: string;

  @ApiPropertyOptional()
  @Expose()
  preferentialTreatments?: string;

  @ApiPropertyOptional()
  @Expose()
  benefitsAndWelfare?: string;

  @ApiPropertyOptional()
  @Expose()
  employmentSelection?: string;

  @ApiPropertyOptional()
  @Expose()
  address?: string;

  // ---- English ----
  @ApiPropertyOptional()
  @Expose()
  title_en?: string;

  @ApiPropertyOptional()
  @Expose()
  intro_en?: string;

  @ApiPropertyOptional()
  @Expose()
  details_en?: string;

  @ApiPropertyOptional()
  @Expose()
  requiredExperience_en?: string;

  @ApiPropertyOptional()
  @Expose()
  requiredDocuments_en?: string;

  @ApiPropertyOptional()
  @Expose()
  qualifications_en?: string;

  @ApiPropertyOptional()
  @Expose()
  preferentialTreatments_en?: string;

  @ApiPropertyOptional()
  @Expose()
  benefitsAndWelfare_en?: string;

  @ApiPropertyOptional()
  @Expose()
  employmentSelection_en?: string;

  @ApiPropertyOptional()
  @Expose()
  address_en?: string;

  // ---- Vietnamese ----
  @ApiPropertyOptional()
  @Expose()
  title_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  intro_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  details_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  requiredExperience_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  requiredDocuments_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  qualifications_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  preferentialTreatments_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  benefitsAndWelfare_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  employmentSelection_vi?: string;

  @ApiPropertyOptional()
  @Expose()
  address_vi?: string;

  // ---- Additional Fields ----
  @ApiProperty()
  @Expose()
  deadlineStart: string;

  @ApiProperty()
  @Expose()
  deadlineEnd: string;

  @ApiProperty()
  @Expose()
  region: string;

  @ApiProperty()
  @Expose()
  @Type(() => AdditionalDocumentDto)
  additionalDocuments: AdditionalDocumentDto[];

  @Expose()
  @Transform(({ value }) => ({
    key: value,
    label: GraduationCategory[value],
  }))
  education: { key: GraduationCategory; label: string };

  @Expose()
  @Transform(({ value }) => ({ key: value, label: PersonalHistory[value] }))
  personalHistory: string;

  @Expose()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map((v) => ({
        key: v,
        label: Occupation[v] ?? v,
      }));
    }
    if (typeof value === 'string') {
      return [{
        key: value,
          label: Occupation[value] ?? value,
        }];
      }
      return [];
    })
  occupation: { key: Occupation; label: string }[];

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

  @Expose()
  type: string;

  @ApiPropertyOptional()
  @Expose()
  attachments?: string[];

  @ApiPropertyOptional()
  @Expose()
  documentationForms?: string[];

  @ApiProperty({ type: [String], nullable: true })
  @Expose()
  image?: string[];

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
