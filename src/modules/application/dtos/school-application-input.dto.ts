import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  ValidateNested,
  IsNotEmpty,
  IsString,
  IsArray,
  Validate,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import {
  SchoolApplicationDocumentType,
  SchoolApplicationStatus,
  StudentType,
  SchoolApplicationDocumentStatus,
} from '../enums/application.enum';
import {
  IsStringWithI18n,
  IsNumberWithI18n,
  IsArrayWithI18n,
  IsEnumWithI18n,
  IsEmailWithI18n,
  IsUUIDWithI18n,
} from '../../common/helpers/validation.helpers';
import { TransformToDtoArray } from '../../common/decorators/transform-to-dto-array.decorator';

export class SchoolApplicationDocumentInputDto {
  @ApiProperty({
    description: 'Type of the document being uploaded (e.g., application_form)',
  })
  @IsStringWithI18n()
  documentType: SchoolApplicationDocumentType | string;

  @ApiProperty({
    type: [String],
    description: 'File URLs for additional documents',
  })
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  files?: string[];
}

class AdditionalDocumentDto {
  @IsStringWithI18n()
  @IsNotEmpty()
  name: string;

  @IsArrayWithI18n()
  @IsStringWithI18n({ each: true })
  links: string[];
}

export class SchoolApplicationInputDto {
  @IsEmailWithI18n()
  @ApiProperty({ example: 'student@example.com' })
  email: string;

  @ApiProperty({ example: 1990 })
  @IsNumberWithI18n()
  @Transform(({ value }) => Number(value))
  yearOfBirth: number;

  @IsEnumWithI18n(StudentType)
  @ApiProperty({ enum: StudentType, example: StudentType.NEW })
  studentType: StudentType;

  // FILES - Multiple file uploads (up to 4 URLs per field)
  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  proofOfUniversityAttendance?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  universityTranscript?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  certOfForeignNationalityFather?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  applicationForAdmission?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  selfIntroduction?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  academicConsentForm?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  highSchoolGraduationCert?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  highSchoolTranscript?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  certOfForeignNationalityMother?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  certOfForeignNationalityApplicant?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  certOfFamilyRelationship?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  copyOfAlienRegCard?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  topikOrEnglishTranscript?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  bankStatement?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  koreanLangCourseCertAtDomesticUni?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @Transform(({ value }) => value.split(',').map((id: string) => id.trim()))
  @IsArray()
  @IsString({ each: true })
  etc?: string[];

  @ApiPropertyOptional({ type: [AdditionalDocumentDto] })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => AdditionalDocumentDto)
  @TransformToDtoArray(AdditionalDocumentDto)
  additionalDocuments?: AdditionalDocumentDto[];

  @IsEnumWithI18n(SchoolApplicationStatus)
  @IsOptional()
  status?: SchoolApplicationStatus;

  @IsOptional()
  decisionDate?: string;
}

export class UpdateSchoolApplicationStatusDto {
  @ApiProperty({
    enum: SchoolApplicationStatus,
    description: 'status of the application',
  })
  @IsEnumWithI18n(SchoolApplicationStatus)
  status: SchoolApplicationStatus;

  @ApiPropertyOptional()
  @IsStringWithI18n()
  @IsOptional()
  note?: string;
}

export class SchoolApplicationDocumentStatusUpdateDto {
  @ApiProperty()
  @IsUUIDWithI18n()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsEnumWithI18n(SchoolApplicationDocumentStatus)
  documentStatus: SchoolApplicationDocumentStatus;

  @ApiProperty()
  @IsStringWithI18n()
  @IsNotEmpty()
  note: string;
}

export class BulkSchoolApplicationDocumentStatusUpdateDto {
  @ApiProperty({
    type: [SchoolApplicationDocumentStatusUpdateDto],
  })
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => SchoolApplicationDocumentStatusUpdateDto)
  @TransformToDtoArray(SchoolApplicationDocumentStatusUpdateDto)
  documents: SchoolApplicationDocumentStatusUpdateDto[];
}
