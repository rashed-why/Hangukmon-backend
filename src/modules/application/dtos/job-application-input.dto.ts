import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  ValidateNested,
  IsNotEmpty,
  IsString,
  IsArray,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

import {
  JobApplicationDocumentType,
  JobApplicationStatus,
  JobApplicationDocumentStatus,
} from '../enums/application.enum';
import { ResumeEducationInputDto } from '../../resume/dtos/resume-education.dto';
import { ResumeCareerInputDto } from '../../resume/dtos/resume-career.dto';
import { ResumeCertificationInputDto } from '../../resume/dtos/resume-certification.dto';
import { ResumeLanguageInputDto } from '../../resume/dtos/resume-language.dto';
import {
  PrimaryOccupation,
  SecondaryOccupation,
} from '../../resume/enums/resume.enums';
import { TransformToDtoArray } from '../../common/decorators/transform-to-dto-array.decorator';
import {
  IsStringWithI18n,
  IsNumberWithI18n,
  IsArrayWithI18n,
  IsEnumWithI18n,
  IsUUIDWithI18n,
} from '../../common/helpers/validation.helpers';

export class JobApplicationDocumentInputDto {
  @ApiProperty({
    description: 'Type of the document being uploaded (e.g., application_form)',
  })
  @IsStringWithI18n()
  documentType: JobApplicationDocumentType | string;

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

class ApplicationAdditionalDocumentDto {
  @ApiProperty({ example: 'Portfolio' })
  @IsStringWithI18n()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    type: [String],
    description: 'Links or file URLs for the additional document',
  })
  @IsArrayWithI18n()
  @IsStringWithI18n({ each: true })
  links: string[];
}

export class JobApplicationInputDto {
  @ApiProperty({ example: 'male' })
  @IsStringWithI18n()
  gender: string;

  @ApiProperty({ example: 1990 })
  @IsNumberWithI18n()
  @Transform(({ value }) => Number(value))
  yearOfBirth: number;

  @ApiProperty({ example: 'user@example.com' })
  @IsStringWithI18n()
  email: string;

  @ApiProperty({ enum: PrimaryOccupation })
  @IsEnumWithI18n(PrimaryOccupation)
  primaryOccupation: PrimaryOccupation;

  @ApiPropertyOptional({ enum: SecondaryOccupation })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsEnumWithI18n(SecondaryOccupation)
  secondaryOccupation?: SecondaryOccupation;

  @ApiProperty({ example: 'Node.js, TypeScript, PostgreSQL' })
  @IsStringWithI18n()
  jobsAndSkills: string;

  @ApiProperty({ example: 50000 })
  @IsNumberWithI18n()
  @Transform(({ value }) => Number(value))
  desiredSalary: number;

  @ApiPropertyOptional({ type: [ResumeEducationInputDto] })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => ResumeEducationInputDto)
  @TransformToDtoArray(ResumeEducationInputDto)
  educations?: ResumeEducationInputDto[];

  @ApiPropertyOptional({ type: [ResumeCareerInputDto] })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => ResumeCareerInputDto)
  @TransformToDtoArray(ResumeCareerInputDto)
  careers?: ResumeCareerInputDto[];

  @ApiPropertyOptional({ type: [ResumeCertificationInputDto] })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => ResumeCertificationInputDto)
  @TransformToDtoArray(ResumeCertificationInputDto)
  certifications?: ResumeCertificationInputDto[];

  @ApiPropertyOptional({ type: [ResumeLanguageInputDto] })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => ResumeLanguageInputDto)
  @TransformToDtoArray(ResumeLanguageInputDto)
  languages?: ResumeLanguageInputDto[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for personal resume',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  personalResume?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for self introduction',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  selfIntroduction?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for portfolio',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  portfolio?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for TOPIK/English transcript',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  topikOrEnglishTranscript?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for related qualifications',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  relatedQualifications?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for Korean language course cert',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  koreanLangCourseCertAtDomesticUni?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for additional documents',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  etc?: string[];

  @ApiPropertyOptional({ type: [ApplicationAdditionalDocumentDto] })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => ApplicationAdditionalDocumentDto)
  @TransformToDtoArray(ApplicationAdditionalDocumentDto)
  additionalDocuments?: ApplicationAdditionalDocumentDto[];

  @IsEnumWithI18n(JobApplicationStatus)
  @IsOptional()
  status?: JobApplicationStatus;

  @IsOptional()
  decisionDate?: string;
}

export class UpdateJobApplicationStatusDto {
  @ApiProperty({
    enum: JobApplicationStatus,
    description: 'status of the application',
  })
  @IsEnumWithI18n(JobApplicationStatus)
  status: JobApplicationStatus;

  @ApiPropertyOptional()
  @IsStringWithI18n()
  @IsOptional()
  note?: string;
}

export class JobApplicationDocumentStatusUpdateDto {
  @ApiProperty()
  @IsUUIDWithI18n()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsEnumWithI18n(JobApplicationDocumentStatus)
  documentStatus: JobApplicationDocumentStatus;

  @ApiProperty()
  @IsStringWithI18n()
  @IsNotEmpty()
  note: string;
}

export class BulkJobApplicationDocumentStatusUpdateDto {
  @ApiProperty({
    type: [JobApplicationDocumentStatusUpdateDto],
  })
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => JobApplicationDocumentStatusUpdateDto)
  @TransformToDtoArray(JobApplicationDocumentStatusUpdateDto)
  documents: JobApplicationDocumentStatusUpdateDto[];
}
