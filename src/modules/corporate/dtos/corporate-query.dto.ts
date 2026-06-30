// dtos/corporate-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { IsStringWithI18n } from '../../common/helpers/validation.helpers';

export class CorporateQueryDto {
  @ApiPropertyOptional({
    description: 'Search string (corporate name)',
    example: 'Hyundai Capital',
  })
  @IsOptional()
  @IsStringWithI18n()
  search?: string;
}
