import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { EmploymentType } from '../enums/resume.enums';
import {
  IsStringWithI18n,
  IsBooleanWithI18n,
  IsEnumWithI18n,
  LengthWithI18n,
} from '../../common/helpers/validation.helpers';
import { Expose } from 'class-transformer';

export class ResumeCareerInputDto {
  @Expose()
  @ApiProperty()
  @IsBooleanWithI18n()
  isNewbie: boolean;

  @Expose()
  @ApiProperty()
  @IsBooleanWithI18n()
  isCurrentlyEmployed: boolean;

  @Expose()
  @ApiProperty({ example: '2020-05', required: false })
  @IsOptional()
  @IsStringWithI18n()
  @LengthWithI18n(7, 7)
  employmentYearAndMonth?: string;

  @Expose()
  @ApiProperty({ example: '2022-08', required: false })
  @IsOptional()
  @IsStringWithI18n()
  @LengthWithI18n(7, 7)
  retirementYearAndMonth?: string;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  companyName: string;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  departmentAndPosition: string;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  annualSalary: string;

  @Expose()
  @ApiProperty({ enum: EmploymentType })
  @IsEnumWithI18n(EmploymentType)
  employmentType: EmploymentType;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  details: string;
}

export class ResumeCareerUpdateDto extends PartialType(ResumeCareerInputDto) {}

export class ResumeCareerOutputDto extends ResumeCareerInputDto {
  @ApiProperty()
  id: string;
}
