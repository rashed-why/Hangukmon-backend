import { PartialType, ApiProperty, OmitType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsArray, IsString } from 'class-validator';
import { SchoolResumeInputDto } from './resume-study-abroad-input.dto';

export class SchoolResumeUpdateBase extends OmitType(SchoolResumeInputDto, [
  'proofOfUniversityAttendance',
  'universityTranscript',
  'certOfForeignNationalityFather',
  'applicationForAdmission',
  'selfIntroduction',
  'academicConsentForm',
  'highSchoolGraduationCert',
  'highSchoolTranscript',
  'certOfForeignNationalityMother',
  'certOfForeignNationalityApplicant',
  'certOfFamilyRelationship',
  'copyOfAlienRegCard',
  'topikOrEnglishTranscript',
  'bankStatement',
  'koreanLangCourseCertAtDomesticUni',
  'etc',
] as const) {}

export class SchoolResumeUpdateDto extends PartialType(SchoolResumeUpdateBase) {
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
}
