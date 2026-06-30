import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, ValidateNested } from 'class-validator';
import {
  IsStringWithI18n,
  IsEnumWithI18n,
  IsArrayWithI18n,
} from '../../common/helpers/validation.helpers';
import { Transform, Type } from 'class-transformer';
import { TransformToDtoArray } from '../../common/decorators/transform-to-dto-array.decorator';
import {
  DegreeType,
  Specialities,
  GraduationCategory,
  ExposeEnum,
  SituationEnum,
} from '../enums/school.enums';

class AdditionalDocumentDto {
  @ApiProperty()
  @IsStringWithI18n()
  name: string;

  @ApiProperty()
  @IsStringWithI18n()
  description: string;
}

class AdditionalDocumentGroupDto {
  @ApiPropertyOptional({
    description: 'Documents for new students',
    type: [AdditionalDocumentDto],
    example: [
      {
        name: 'parentalConsentForm',
        description: 'Must be signed by both parents',
      },
    ],
  })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => AdditionalDocumentDto)
  @TransformToDtoArray(AdditionalDocumentDto)
  newStudents?: AdditionalDocumentDto[];

  @ApiPropertyOptional({
    description: 'Documents for transfer students',
    type: [AdditionalDocumentDto],
    example: [
      {
        name: 'transferApproval',
        description: 'Must include current institution’s approval letter',
      },
    ],
  })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => AdditionalDocumentDto)
  @TransformToDtoArray(AdditionalDocumentDto)
  transferStudents?: AdditionalDocumentDto[];
}
export class SchoolNoticeInputDto {
  @ApiProperty({ example: '9e7cb218-6f5a-47b3-8fc5-214dc876ad91' })
  @IsUUID()
  schoolId: string;

  @ApiProperty({ example: '2025 Spring Admission Notice' })
  @IsStringWithI18n()
  title: string;

  @ApiProperty({ example: '<p>This is the detailed content...</p>' })
  @IsStringWithI18n()
  details: string;

  @ApiPropertyOptional({
    example: '<ul><li>Passport</li><li>Transcript</li></ul>',
  })
  @IsOptional()
  @IsStringWithI18n()
  requiredDocuments?: string;

  @ApiPropertyOptional({ example: '<p>Must have a minimum GPA of 3.0</p>' })
  @IsOptional()
  @IsStringWithI18n()
  qualifications?: string;

  @ApiPropertyOptional({ example: '<p>Scholarships available for top 10%</p>' })
  @IsOptional()
  @IsStringWithI18n()
  preferentialTreatments?: string;

  @ApiPropertyOptional({
    example: '<p>On-campus housing, meal plan, insurance</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  benefitsAndWelfare?: string;

  @ApiPropertyOptional({ example: '<p>Exchange opportunities with Japan</p>' })
  @IsOptional()
  @IsStringWithI18n()
  studyAbroadSelection?: string;

  @ApiPropertyOptional({ example: '<p>address in Korean</p>' })
  @IsOptional()
  @IsStringWithI18n()
  address?: string;

  @ApiPropertyOptional({ example: '123 Gangnam-daero, Seoul, South Korea' })
  @IsStringWithI18n()
  street?: string;

  @ApiProperty({ example: '2025-12-31' })
  @IsStringWithI18n()
  deadlineStart: string;

  @ApiProperty({ example: '2025-12-31' })
  @IsStringWithI18n()
  deadlineEnd: string;

  // ---- English Fields ----
  @ApiPropertyOptional({ example: 'Spring Admission' })
  @IsOptional()
  @IsStringWithI18n()
  title_en?: string;

  @ApiPropertyOptional({ example: '<p>Details in English...</p>' })
  @IsOptional()
  @IsStringWithI18n()
  details_en?: string;

  @ApiPropertyOptional({ example: '<ul><li>Passport</li></ul>' })
  @IsOptional()
  @IsStringWithI18n()
  requiredDocuments_en?: string;

  @ApiPropertyOptional({ example: '<p>English qualifications</p>' })
  @IsOptional()
  @IsStringWithI18n()
  qualifications_en?: string;

  @ApiPropertyOptional({ example: '<p>English preferential treatments</p>' })
  @IsOptional()
  @IsStringWithI18n()
  preferentialTreatments_en?: string;

  @ApiPropertyOptional({ example: '<p>English benefits and welfare</p>' })
  @IsOptional()
  @IsStringWithI18n()
  benefitsAndWelfare_en?: string;

  @ApiPropertyOptional({ example: '<p>Study abroad details in English</p>' })
  @IsOptional()
  @IsStringWithI18n()
  studyAbroadSelection_en?: string;

  @ApiPropertyOptional({ example: '<p>address in English</p>' })
  @IsOptional()
  @IsStringWithI18n()
  address_en?: string;

  // ---- Vietnamese Fields ----
  @ApiPropertyOptional({ example: 'Thông báo nhập học mùa xuân' })
  @IsOptional()
  @IsStringWithI18n()
  title_vi?: string;

  @ApiPropertyOptional({ example: '<p>Chi tiết tiếng Việt...</p>' })
  @IsOptional()
  @IsStringWithI18n()
  details_vi?: string;

  @ApiPropertyOptional({ example: '<ul><li>Hộ chiếu</li></ul>' })
  @IsOptional()
  @IsStringWithI18n()
  requiredDocuments_vi?: string;

  @ApiPropertyOptional({ example: '<p>Yêu cầu tiếng Việt</p>' })
  @IsOptional()
  @IsStringWithI18n()
  qualifications_vi?: string;

  @ApiPropertyOptional({ example: '<p>Ưu đãi đặc biệt tiếng Việt</p>' })
  @IsOptional()
  @IsStringWithI18n()
  preferentialTreatments_vi?: string;

  @ApiPropertyOptional({ example: '<p>Phúc lợi tiếng Việt</p>' })
  @IsOptional()
  @IsStringWithI18n()
  benefitsAndWelfare_vi?: string;

  @ApiPropertyOptional({ example: '<p>Du học tiếng Việt</p>' })
  @IsOptional()
  @IsStringWithI18n()
  studyAbroadSelection_vi?: string;

  @ApiPropertyOptional({ example: '<p>Du học tiếng Việt</p>' })
  @IsOptional()
  @IsStringWithI18n()
  address_vi?: string;

  @ApiProperty({ enum: GraduationCategory })
  @IsEnumWithI18n(GraduationCategory)
  education: GraduationCategory;

  @ApiProperty({ enum: DegreeType })
  @IsEnumWithI18n(DegreeType)
  degree: DegreeType;

  @ApiProperty({
    enum: Specialities,
    isArray: true,
    description: 'Multiple values allowed, comma-separated',
  })
  @IsEnumWithI18n(Specialities, { each: true })
  @IsArrayWithI18n()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((v) => v.trim());
    }
    return value;
  })
  specialities: Specialities[];

  @ApiProperty({ enum: ExposeEnum })
  @IsEnumWithI18n(ExposeEnum)
  expose: ExposeEnum;

  @ApiProperty({ enum: SituationEnum })
  @IsEnumWithI18n(SituationEnum)
  situation: SituationEnum;

  @ApiProperty({ example: 'seoul' })
  @IsStringWithI18n()
  region: string;

  @ApiPropertyOptional({
    description:
      'An object with two keys: "newStudents" and "transferStudents", each containing an array of additional documents.',
    type: AdditionalDocumentGroupDto,
  })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => AdditionalDocumentGroupDto)
  @TransformToDtoArray(AdditionalDocumentGroupDto)
  additionalDocuments?: AdditionalDocumentGroupDto;

  // ---- Attachments ----
  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload notice attachment',
  })
  @IsOptional()
  attachments?: string[];

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload notice documentation forms',
  })
  @IsOptional()
  documentationForms?: string[];

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload school notice images (thumbnails)',
  })
  @IsOptional()
  image: any;
}
