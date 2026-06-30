import { ApiProperty } from '@nestjs/swagger';
import {
  IsUUID,
  ValidateIf,
  IsEnum,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { ScrapNoticeType } from '../enums/scrap.enums';

@ValidatorConstraint({ name: 'isValidScrapInput', async: false })
class IsValidScrapInput implements ValidatorConstraintInterface {
  validate(_: any, args: ValidationArguments) {
    const { schoolId, noticeId, noticeType } = args.object as ScrapInputDto;

    // Must provide either: (schoolId) or (noticeId + noticeType)
    const isValidSchoolScrap = !!schoolId;
    const isValidNoticeScrap = !!noticeId && !!noticeType;

    return isValidSchoolScrap || isValidNoticeScrap;
  }

  defaultMessage(args: ValidationArguments) {
    return 'You must provide either schoolId OR both noticeId and noticeType';
  }
}

export class ScrapInputDto {
  @ApiProperty({ example: 'school-uuid', required: false })
  @ValidateIf((o) => !o.noticeId || !o.noticeType)
  @IsUUID()
  schoolId?: string;

  @ApiProperty({ example: 'notice-uuid', required: false })
  @ValidateIf((o) => !o.schoolId)
  @IsUUID()
  noticeId?: string;

  @ApiProperty({ example: 'SCHOOL', required: false, enum: ScrapNoticeType })
  @ValidateIf((o) => !o.schoolId)
  @IsEnum(ScrapNoticeType)
  noticeType?: ScrapNoticeType;

  @Validate(IsValidScrapInput)
  validateInput: boolean;
}
