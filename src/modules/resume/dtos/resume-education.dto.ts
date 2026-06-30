import { ApiProperty, PartialType } from '@nestjs/swagger';
import { GraduationCategory, DegreeType } from '../enums/resume.enums';
import {
  IsStringWithI18n,
  IsBooleanWithI18n,
  LengthWithI18n,
  IsEnumWithI18n,
} from '../../common/helpers/validation.helpers';
import { Expose, Transform } from 'class-transformer';
import { IsOptional } from 'class-validator';
export class ResumeEducationInputDto {
  @Expose()
  @ApiProperty()
  @IsBooleanWithI18n()
  isCurrent: boolean;

  @Expose()
  @ApiProperty({ example: '2020-09' })
  @IsStringWithI18n()
  @LengthWithI18n(7, 7)
  admissionYear: string;

  @Expose()
  @ApiProperty({ example: '2024-06' })
  @IsStringWithI18n()
  @LengthWithI18n(7, 7)
  graduationYear: string;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  schoolName: string;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  majorsAndDegrees: string;

  @Expose()
  @ApiProperty({
    enum: GraduationCategory,
    enumName: 'GraduationCategory',
    example: GraduationCategory.COLLEGE_4_YEAR,
  })
  @IsEnumWithI18n(GraduationCategory)
  graduationCategory: GraduationCategory;

  @Expose()
  @IsOptional()
  @ApiProperty({
    enum: DegreeType,
    enumName: 'DegreeType',
    example: DegreeType.BACHELOR,
    required: false,
  })
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsEnumWithI18n(DegreeType)
  degree?: DegreeType;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  activityDetails: string;
}

export class ResumeEducationUpdateDto extends PartialType(
  ResumeEducationInputDto,
) {}

export class ResumeEducationOutputDto extends ResumeEducationInputDto {
  @ApiProperty()
  id: string;
}
