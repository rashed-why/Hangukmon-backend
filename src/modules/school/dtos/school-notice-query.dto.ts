// dtos/school-notice-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import {
  IsEnumWithI18n,
  IsArrayWithI18n,
} from '../../common/helpers/validation.helpers';
import {
  GraduationCategory,
  DegreeType,
  Specialities,
} from '../enums/school.enums';
import { ToArray } from '../../common/helpers/query-array-transform.helpers';
import { Occupation } from '../../corporate/enums/corporate.enums';
import { MajorRegion } from '../../common/enums/user.enum';


export class SchoolNoticeQueryDto {
  @ApiPropertyOptional({
    enum: MajorRegion,
    isArray: true,
    example: [MajorRegion.SEOUL, MajorRegion.INCHEON],
    description: 'Filter by major region(s)',
  })
  @IsOptional()
  @IsEnumWithI18n(MajorRegion, { each: true })
  @IsArrayWithI18n()
  @ToArray()
  region?: MajorRegion[];

  @ApiPropertyOptional({
    enum: Object.keys(Specialities),
    isArray: true,
    description: 'Enum keys from Specialities',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(Object.keys(Specialities), { each: true })
  @ToArray()
  specialities?: (keyof typeof Specialities)[];

  @ApiPropertyOptional({
    enum: Object.keys(DegreeType),
    isArray: true,
    description: 'Enum keys from DegreeType',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(Object.keys(DegreeType), { each: true })
  @ToArray()
  degree?: (keyof typeof DegreeType)[];

  @ApiPropertyOptional({
    enum: Object.keys(GraduationCategory),
    isArray: true,
    description: 'Enum keys from GraduationCategory',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(Object.keys(GraduationCategory), { each: true })
  @ToArray()
  education?: (keyof typeof GraduationCategory)[];

  @ApiPropertyOptional({
    enum: Object.keys(Occupation),
    isArray: true,
    description: 'Enum keys from Occupation',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(Object.keys(Occupation), { each: true })
  @ToArray()
  occupation?: (keyof typeof Occupation)[];
}
