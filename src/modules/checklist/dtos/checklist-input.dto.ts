import { ApiProperty } from '@nestjs/swagger';
import {
  MinWithI18n,
  MaxWithI18n,
  IsNumberWithI18n,
} from '../../common/helpers/validation.helpers';

export class StudyAbroadChecklistInputDto {
  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  preparing: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  admission: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  visa: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  entry: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  school: number;
}

export class CorporateChecklistInputDto {
  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  determination: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  public_notice: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  visa: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  entry: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumberWithI18n()
  @MinWithI18n(0)
  @MaxWithI18n(100)
  corporate: number;
}
