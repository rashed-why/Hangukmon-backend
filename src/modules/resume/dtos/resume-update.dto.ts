import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ResumeInputDto } from './resume-input.dto';
import { IsOptional, IsArray, IsString } from 'class-validator';

// Step 1: Create base DTO without file fields
export class ResumeUpdateBase extends OmitType(ResumeInputDto, [
  'personalResume',
  'selfIntroduction',
  'portfolio',
  'topikOrEnglishTranscript',
  'relatedQualifications',
  'koreanLangCourseCertAtDomesticUni',
  'etc',
] as const) {}

export class ResumeUpdateDto extends PartialType(ResumeUpdateBase) {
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
}
