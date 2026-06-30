import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';
import { IsStringWithI18n } from '../../common/helpers/validation.helpers';
import { Expose } from 'class-transformer';
export class ResumeCertificationInputDto {
  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  awardedActivities: string;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  awardDetails: string;

  @Expose()
  @ApiProperty()
  @IsDateString()
  awardedDate: Date;
}

export class ResumeCertificationUpdateDto extends PartialType(
  ResumeCertificationInputDto,
) {}

export class ResumeCertificationOutputDto extends ResumeCertificationInputDto {
  @ApiProperty()
  id: string;
}
