// dtos/school-notice-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import {
  IsEnumWithI18n,
  IsArrayWithI18n,
} from '../../common/helpers/validation.helpers';
import { ToArray } from '../../common/helpers/query-array-transform.helpers';
import { MembershipStatus } from '../enums/common.enums';

export class MemberMgtQueryDto {
  @ApiPropertyOptional({
    enum: MembershipStatus,
    isArray: true,
    description: 'Enum keys from Specialities',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(MembershipStatus, { each: true })
  @ToArray()
  status?: MembershipStatus[];
}
