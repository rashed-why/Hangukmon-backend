// dtos/school-notice-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import {
  IsEnumWithI18n,
  IsArrayWithI18n,
  IsPersonalHistoryRange,
} from '../../common/helpers/validation.helpers';
import { GraduationCategory, Occupation } from '../enums/corporate.enums';
import { ToArray } from '../../common/helpers/query-array-transform.helpers';
import { MajorRegion } from '../../common/enums/user.enum';

export class CorporateNoticeQueryDto {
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
    example: '1_year - 2_years',
    description:
      'Personal History (e.g. "newbie", "1_year - 2_years", "2_years - 5_years", "unrelated", "3_years")',
  })
  @IsOptional()
  @IsPersonalHistoryRange()
  personal_history?: string;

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
