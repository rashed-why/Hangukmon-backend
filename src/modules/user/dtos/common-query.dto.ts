import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsDateString, IsEnum } from 'class-validator';
import {
  IsEnumWithI18n,
  IsArrayWithI18n,
  IsStringWithI18n,
} from '../../common/helpers/validation.helpers';
import {
  ExposeEnum,
  SituationEnum,
  DeadlineFilterEnum,
} from '../enums/common.enums';
import { ToArray } from '../../common/helpers/query-array-transform.helpers';

export class AdminCorporateNoticeQueryDto {
  @ApiPropertyOptional({
    enum: SituationEnum,
    isArray: true,
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(SituationEnum, { each: true })
  @ToArray()
  status?: SituationEnum[];

  @ApiPropertyOptional({
    enum: ExposeEnum,
    isArray: true,
    description: 'Enum keys from exposure',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(ExposeEnum, { each: true })
  @ToArray()
  exposure?: ExposeEnum[];

  @ApiPropertyOptional({
    enum: DeadlineFilterEnum,
    description:
      'Predefined deadline filter (ignored if custom range is provided)',
  })
  @IsOptional()
  @IsEnum(DeadlineFilterEnum)
  dateRange?: DeadlineFilterEnum;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    description: 'Start date (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    description: 'End date (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiPropertyOptional({
    description: 'Search string (corporate name, corporate phone, corporate region, corporate homepage)',
    example: 'Hyundai',
  })
  @IsOptional()
  @IsStringWithI18n()
  search?: string;
}

export class AdminSchoolNoticeQueryDto {
  @ApiPropertyOptional({
    enum: SituationEnum,
    isArray: true,
    description: 'Enum keys from Personal history',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(SituationEnum, { each: true })
  @ToArray()
  status?: SituationEnum[];

  @ApiPropertyOptional({
    enum: ExposeEnum,
    isArray: true,
    description: 'Enum keys from exposure',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(ExposeEnum, { each: true })
  @ToArray()
  exposure?: ExposeEnum[];

  @ApiPropertyOptional({
    enum: DeadlineFilterEnum,
    description:
      'Predefined deadline filter (ignored if custom range is provided)',
  })
  @IsOptional()
  @IsEnum(DeadlineFilterEnum)
  dateRange?: DeadlineFilterEnum;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    description: 'Start date (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    description: 'End date (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  end_date?: string;


  @ApiPropertyOptional({
    description: 'Search string (school name, school phone number, school region, school website)',
    example: 'Seoul National University',
  })
  @IsOptional()
  @IsStringWithI18n()
  search?: string;
}
