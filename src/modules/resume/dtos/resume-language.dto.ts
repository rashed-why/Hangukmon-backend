import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsStringWithI18n } from '../../common/helpers/validation.helpers';
import { Expose } from 'class-transformer';
export class ResumeLanguageInputDto {
  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  languageName: string;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  proficiencyLevel: string;

  @Expose()
  @ApiProperty()
  @IsStringWithI18n()
  testDetails: string;
}

export class ResumeLanguageUpdateDto extends PartialType(
  ResumeLanguageInputDto,
) {}

export class ResumeLanguageOutputDto extends ResumeLanguageInputDto {
  @Expose()
  @ApiProperty()
  id: string;
}
