import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, Matches } from 'class-validator';
import { MembershipType, ROLE } from '../../common/enums/user.enum';
import {
  IsStringWithI18n,
  IsEnumWithI18n,
  LengthWithI18n,
  IsEmailWithI18n,
  IsNotEmptyWithI18n,
  MaxLengthWithI18n,
  IsBooleanWithI18n,
} from '../../common/helpers/validation.helpers';
import { Expose, Transform } from 'class-transformer';

export class RegisterInput {
  @ApiProperty()
  @IsNotEmptyWithI18n()
  @MaxLengthWithI18n(100)
  @IsStringWithI18n()
  name: string;

  @ApiProperty({ example: '82' })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  @Matches(/^\d{1,4}$/, { message: 'Country code must be digits only' })
  countryCode: string;

  @ApiProperty({ example: '8166372489' })
  @IsStringWithI18n()
  @MaxLengthWithI18n(200)
  @IsNotEmptyWithI18n()
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  phone: string;

  @ApiProperty()
  @IsNotEmptyWithI18n()
  @LengthWithI18n(6, 100)
  @IsStringWithI18n()
  password: string;

  @ApiProperty()
  @IsNotEmptyWithI18n()
  @IsEmailWithI18n()
  @MaxLengthWithI18n(200)
  email: string;

  roles: ROLE[] = [ROLE.USER];

  @ApiProperty({
    description: 'Membership Type',
    enum: MembershipType,
  })
  @IsEnumWithI18n(MembershipType)
  membership_type?: MembershipType;

  @ApiProperty({ type: Boolean, default: false })
  @IsBooleanWithI18n()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string' && value === 'true') return true;
    return false;
  })
  is_google: boolean;
}
