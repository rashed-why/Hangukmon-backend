import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsArray, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import {
  IsStringWithI18n,
  IsNumberWithI18n,
} from '../../common/helpers/validation.helpers';
import { UserBaseUpdate } from '../../common/dtos/user-base-input.dto';

export class SchoolUpdateDto extends UserBaseUpdate {
  @ApiPropertyOptional({ example: 'Korea National University' })
  @IsOptional()
  @IsStringWithI18n()
  name?: string;

  @ApiPropertyOptional({ example: 'Korea National University' })
  @IsOptional()
  @IsStringWithI18n()
  name_en?: string;

  @ApiPropertyOptional({ example: 'Korea National University' })
  @IsOptional()
  @IsStringWithI18n()
  name_vi?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  school_requirement?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  school_requirement_en?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  school_requirement_vi?: string;

  @ApiPropertyOptional({ example: 'Seoul' })
  @IsOptional()
  @IsStringWithI18n()
  region?: string;

  @ApiPropertyOptional({
    example:
      'One of the leading universities in Korea with a focus on innovation and global outreach.',
  })
  @IsOptional()
  @IsStringWithI18n()
  introduction?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  introduction_en?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  introduction_vi?: string;

  @ApiPropertyOptional({ example: '123 Gangnam-daero, Seoul, South Korea' })
  @IsOptional()
  @IsStringWithI18n()
  address?: string;

  @ApiPropertyOptional({ example: '123 Gangnam-daero, Seoul, South Korea' })
  @IsOptional()
  @IsStringWithI18n()
  street?: string;

  @ApiPropertyOptional({ example: '212345678' })
  @IsOptional()
  @IsStringWithI18n()
  phoneNumber?: string;

  @ApiPropertyOptional({ example: 'https://www.koreauniv.ac.kr' })
  @IsOptional()
  @IsStringWithI18n()
  websiteUrl?: string;

  @ApiPropertyOptional({
    example: 'Computer Science, International Business, AI Engineering',
  })
  @IsOptional()
  @IsStringWithI18n()
  popularDepartments?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  popularDepartments_en?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  popularDepartments_vi?: string;

  @ApiPropertyOptional({
    example:
      'Strong alumni network, High employment rate, Industry collaboration',
  })
  @IsOptional()
  @IsStringWithI18n()
  characteristics?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  characteristics_en?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  characteristics_vi?: string;

  @ApiPropertyOptional({
    description: 'Graduate employment rate (%)',
  })
  @IsOptional()
  @IsStringWithI18n()
  @Transform(({ value }) => (value !== undefined ? value : value))
  employmentRate?: string;

  @ApiPropertyOptional({
    description: 'Freshman competition rate (applicants per slot)',
  })
  @IsOptional()
  @IsStringWithI18n()
  @Transform(({ value }) => (value !== undefined ? value : value))
  freshmanCompetitionRate?: string;

  @ApiPropertyOptional({
    example: 1500,
    description: 'Number of students the school plans to recruit (nullable)',
  })
  @IsOptional()
  @IsNumberWithI18n()
  @Transform(({ value }) =>
    value === null || value === '' ? null : Number(value),
  )
  numberOfRecruits?: number;

  @ApiPropertyOptional({
    example: 5400,
    description: 'Number of applicants for admission (nullable)',
  })
  @IsOptional()
  @IsNumberWithI18n()
  @Transform(({ value }) =>
    value === null || value === '' ? null : Number(value),
  )
  numberOfApplicants?: number;

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for school images',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  images?: string[];
}
