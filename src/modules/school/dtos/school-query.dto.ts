// dtos/school-notice-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { IsStringWithI18n } from '../../common/helpers/validation.helpers';

export class SchoolQueryDto {
  @ApiPropertyOptional({
    description: 'Search string (school name)',
    example: 'Harvard',
  })
  @IsOptional()
  @IsStringWithI18n()
  search?: string;
}
