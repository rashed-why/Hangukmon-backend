// dtos/school-notice-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import {
  IsEnumWithI18n,
  IsArrayWithI18n,
  IsStringWithI18n,
} from '../../common/helpers/validation.helpers';
import { ToArray } from '../../common/helpers/query-array-transform.helpers';
import { MembershipStatusMgt } from '../enums/common.enums';

export class MemberMgtQueryDto {
  @ApiPropertyOptional({
    enum: MembershipStatusMgt,
    isArray: true,
    description: 'Enum keys from members',
  })
  @IsOptional()
  @IsArrayWithI18n()
  @IsEnumWithI18n(MembershipStatusMgt, { each: true })
  @ToArray()
  status?: MembershipStatusMgt[];

  @ApiPropertyOptional({
    description:
      'Search string (school or corporate name, school or corporate phone, email, user phone, profile name, membershipStatus)',
    example: 'Harvard',
  })
  @IsOptional()
  @IsStringWithI18n()
  search?: string;
}
