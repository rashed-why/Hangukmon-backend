import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import {
  IsStringWithI18n,
  IsNumberWithI18n,
  IsNotEmptyWithI18n,
} from '../../common/helpers/validation.helpers';
import { UserBaseInput } from '../../common/dtos/user-base-input.dto';

export class SchoolCheckDto {
  @ApiProperty()
  @IsStringWithI18n()
  school_name: string;
}
export class SchoolInputDto extends UserBaseInput {
  @ApiProperty({ example: 'Korea National University' })
  @IsStringWithI18n()
  name: string;

  @ApiProperty({ example: 'Korea National University' })
  @IsStringWithI18n()
  @IsOptional()
  name_en?: string;

  @ApiProperty({ example: 'Korea National University' })
  @IsStringWithI18n()
  @IsOptional()
  name_vi?: string;

  @ApiProperty()
  @IsStringWithI18n()
  school_requirement: string;

  @ApiPropertyOptional()
  @IsStringWithI18n()
  @IsOptional()
  school_requirement_en?: string;

  @ApiPropertyOptional()
  @IsStringWithI18n()
  @IsOptional()
  school_requirement_vi?: string;

  @ApiProperty({ example: 'Seoul' })
  @IsStringWithI18n()
  region: string;

  @ApiProperty({
    example:
      'One of the leading universities in Korea with a focus on innovation and global outreach.',
  })
  @IsStringWithI18n()
  introduction: string;

  @ApiProperty({
    example:
      'One of the leading universities in Korea with a focus on innovation and global outreach.',
  })
  @IsStringWithI18n()
  @IsOptional()
  introduction_en?: string;

  @ApiProperty({
    example:
      'One of the leading universities in Korea with a focus on innovation and global outreach.',
  })
  @IsStringWithI18n()
  @IsOptional()
  introduction_vi?: string;

  @ApiProperty({ example: '123 Gangnam-daero, Seoul, South Korea' })
  @IsStringWithI18n()
  address: string;

  @ApiProperty({ example: '123 Gangnam-daero, Seoul, South Korea' })
  @IsStringWithI18n()
  street: string;

  @ApiProperty({ example: '212345678' })
  @IsStringWithI18n()
  @IsNotEmptyWithI18n()
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'https://www.koreauniv.ac.kr' })
  @IsStringWithI18n()
  @IsOptional()
  websiteUrl?: string;

  @ApiProperty({
    example: 'Computer Science, International Business, AI Engineering',
  })
  @IsStringWithI18n()
  popularDepartments: string;

  @ApiProperty({
    example: 'Computer Science, International Business, AI Engineering',
  })
  @IsStringWithI18n()
  @IsOptional()
  popularDepartments_en?: string;

  @ApiProperty({
    example: 'Computer Science, International Business, AI Engineering',
  })
  @IsStringWithI18n()
  @IsOptional()
  popularDepartments_vi?: string;

  @ApiProperty({
    example:
      'Strong alumni network, High employment rate, Industry collaboration',
  })
  @IsStringWithI18n()
  characteristics: string;

  @ApiProperty({
    example:
      'Strong alumni network, High employment rate, Industry collaboration',
  })
  @IsStringWithI18n()
  @IsOptional()
  characteristics_en?: string;

  @ApiProperty({
    example:
      'Strong alumni network, High employment rate, Industry collaboration',
  })
  @IsStringWithI18n()
  @IsOptional()
  characteristics_vi?: string;

  @ApiProperty({ description: 'Graduate employment rate (%)' })
  @IsStringWithI18n()
  employmentRate: string;

  @ApiProperty({
    description: 'Freshman competition rate (applicants per slot)',
  })
  @IsStringWithI18n()
  freshmanCompetitionRate: string;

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
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload school images (thumbnails)',
  })
  @IsOptional()
  images?: any;
}
