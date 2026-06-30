import { IsOptional, ValidateNested } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ResumeEducationInputDto } from './resume-education.dto';
import { ResumeCareerInputDto } from './resume-career.dto';
import { ResumeCertificationInputDto } from './resume-certification.dto';
import { ResumeLanguageInputDto } from './resume-language.dto';
import {
  PrimaryOccupation,
  SecondaryOccupation,
  SalaryType,
} from '../enums/resume.enums';
import { TransformToDtoArray } from '../../common/decorators/transform-to-dto-array.decorator';
import {
  MinWithI18n,
  MaxWithI18n,
  IsStringWithI18n,
  IsNumberWithI18n,
  IsBooleanWithI18n,
  IsArrayWithI18n,
  IsEnumWithI18n,
} from '../../common/helpers/validation.helpers';

export class ResumeInputDto {
  @ApiProperty({ example: 'Software Engineer Resume' })
  @IsStringWithI18n()
  title: string;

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

  @ApiPropertyOptional({ example: 50000 })
  @IsOptional()
  @IsNumberWithI18n()
  @Transform(({ value }) => (value === '' ? undefined : Number(value)))
  desiredSalary: number;

  @IsEnumWithI18n(SalaryType)
  @ApiProperty({ enum: SalaryType, example: SalaryType.DIRECT })
  salaryType: SalaryType;

  @ApiProperty({ example: true })
  @IsBooleanWithI18n()
  @Transform(({ value }) => value === 'true' || value === true)
  jobSeekerStatus: boolean;

  @ApiProperty({ example: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  @Transform(({ value }) => Number(value))
  jobSeekerScore: number;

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

  @ApiProperty({ type: 'string', format: 'binary', isArray: true })
  personalResume: any[];

  @ApiProperty({ type: 'string', format: 'binary', isArray: true })
  selfIntroduction: any[];

  @ApiProperty({ type: 'string', format: 'binary', isArray: true })
  portfolio: any[];

  @ApiProperty({ type: 'string', format: 'binary', isArray: true })
  topikOrEnglishTranscript: any[];

  @ApiProperty({ type: 'string', format: 'binary', isArray: true })
  relatedQualifications: any[];

  @ApiProperty({ type: 'string', format: 'binary', isArray: true })
  koreanLangCourseCertAtDomesticUni: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  etc: any[];
}
