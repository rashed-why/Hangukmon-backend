import { ArrayNotEmpty, IsArray, IsOptional, Matches } from 'class-validator';
import { ROLE, MembershipType } from '../../common/enums/user.enum';
import {
  MaxWithI18n,
  IsStringWithI18n,
  IsEnumWithI18n,
  IsEmailWithI18n,
  IsNotEmptyWithI18n,
  IsArrayWithI18n,
  LengthWithI18n,
} from '../../common/helpers/validation.helpers';

export class UserInput {
  @IsEmailWithI18n()
  @MaxWithI18n(200)
  email: string;

  @IsStringWithI18n()
  @MaxWithI18n(100)
  name: string;

  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  @Matches(/^\d{1,4}$/, { message: 'Country code must be digits only' })
  countryCode: string;

  @IsStringWithI18n()
  @IsNotEmptyWithI18n()
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  phone: string;

  @LengthWithI18n(6, 100)
  @IsStringWithI18n()
  password?: string;

  @IsArrayWithI18n()
  @IsOptional()
  @IsEnumWithI18n(ROLE, { each: true })
  roles?: ROLE[];

  @IsOptional()
  @IsEnumWithI18n(MembershipType)
  membership_type?: MembershipType;
}
