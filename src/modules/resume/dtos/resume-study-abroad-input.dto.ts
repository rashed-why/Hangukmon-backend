import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional } from 'class-validator';

import {
  IsNumberWithI18n,
  IsEnumWithI18n,
  IsEmailWithI18n,
  IsStringWithI18n,
} from '../../common/helpers/validation.helpers';
import { StudentType } from '../enums/resume.enums';

export class SchoolResumeInputDto {
  @IsEmailWithI18n()
  @ApiProperty({ example: 'student@example.com' })
  email: string;

  @ApiProperty({ example: 1990 })
  @IsNumberWithI18n()
  @Transform(({ value }) => Number(value))
  yearOfBirth: number;

  @ApiPropertyOptional({ example: 'male' })
  @IsStringWithI18n()
  @IsOptional()
  gender: string;

  @IsEnumWithI18n(StudentType)
  @ApiProperty({ enum: StudentType, example: StudentType.NEW })
  studentType: StudentType;

  // FILES - Multiple file uploads (up to 4 URLs per field)

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  proofOfUniversityAttendance: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  universityTranscript: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  certOfForeignNationalityFather: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  applicationForAdmission: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  selfIntroduction: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  academicConsentForm: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  highSchoolGraduationCert: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  highSchoolTranscript: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  certOfForeignNationalityMother: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  certOfForeignNationalityApplicant: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  certOfFamilyRelationship: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  copyOfAlienRegCard: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  topikOrEnglishTranscript: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  bankStatement: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  koreanLangCourseCertAtDomesticUni: any[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', isArray: true })
  @IsOptional()
  etc: any[];
}
