import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import {
  MinWithI18n,
  MaxWithI18n,
  IsStringWithI18n,
  IsNumberWithI18n,
  IsBooleanWithI18n,
  LengthWithI18n,
  IsUUIDWithI18n,
  IsObjectWithI18n,
} from '../../common/helpers/validation.helpers';

class SupportStatusDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberWithI18n()
  @MinWithI18n(1)
  @MaxWithI18n(100)
  application_completed?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberWithI18n()
  @MinWithI18n(1)
  @MaxWithI18n(100)
  document_supplication?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberWithI18n()
  @MinWithI18n(1)
  @MaxWithI18n(100)
  paper_work_passed?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberWithI18n()
  @MinWithI18n(1)
  @MaxWithI18n(100)
  final_pass?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberWithI18n()
  @MinWithI18n(1)
  @MaxWithI18n(100)
  failed?: number;
}

export class UserProfileInputDto {
  @ApiProperty({
    description: 'UUID of the user',
  })
  @IsUUIDWithI18n()
  user_id?: string;

  @ApiProperty({
    description: 'phone number of the user',
    maxLength: 150,
  })
  @IsStringWithI18n()
  @LengthWithI18n(1, 150)
  phone: string;

  @ApiProperty({
    description: 'Full name of the user',
    maxLength: 150,
  })
  @IsStringWithI18n()
  @LengthWithI18n(1, 150)
  full_name: string;

  @ApiPropertyOptional({
    description: 'Phone verification status',
  })
  @IsOptional()
  @IsBooleanWithI18n()
  phone_verified?: boolean;

  @ApiPropertyOptional({
    description: 'Email verification status',
  })
  @IsOptional()
  @IsBooleanWithI18n()
  email_verified?: boolean;

  @ApiPropertyOptional({
    description: 'country code (e.g. KR)',
  })
  @IsOptional()
  @IsStringWithI18n()
  @LengthWithI18n(2, 10)
  country_code?: string;

  @ApiPropertyOptional({
    description: 'language code (e.g. EN, FR, KR)',
  })
  @IsOptional()
  @IsStringWithI18n()
  @LengthWithI18n(2, 10)
  language_code?: string;

  @ApiPropertyOptional({
    description: 'Profile image URL',
  })
  @IsOptional()
  @IsStringWithI18n()
  profile_image?: string;

  @ApiPropertyOptional({
    description: 'Study abroad support status object',
    type: SupportStatusDto,
  })
  @IsOptional()
  @IsObjectWithI18n()
  @ValidateNested()
  @Type(() => SupportStatusDto)
  study_abroad_support_status?: SupportStatusDto;

  @ApiPropertyOptional({
    description: 'Employment support status object',
    type: SupportStatusDto,
  })
  @IsOptional()
  @IsObjectWithI18n()
  @ValidateNested()
  @Type(() => SupportStatusDto)
  employment_support_status?: SupportStatusDto;

  @ApiPropertyOptional({
    description: 'Resume completion rate (1–100)',
    minimum: 1,
    maximum: 100,
    default: 0,
  })
  @IsOptional()
  @IsNumberWithI18n()
  @MinWithI18n(1)
  @MaxWithI18n(100)
  resume_completion_rate?: number;
}
