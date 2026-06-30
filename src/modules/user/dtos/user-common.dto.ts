import { Matches } from 'class-validator';
import { PhoneVerificationPurpose } from '../../common/enums/user.enum';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsStringWithI18n,
  IsEnumWithI18n,
  IsUUIDWithI18n,
  IsEmailWithI18n,
  IsPhoneNumberWithI18n,
  IsNotEmptyWithI18n,
  LengthWithI18n,
} from '../../common/helpers/validation.helpers';

export class EmailCheckDto {
  @ApiProperty()
  @IsEmailWithI18n()
  email: string;
}

export class PhoneCheckDto {
  @ApiProperty()
  @IsPhoneNumberWithI18n()
  phone: string;
}

export class EmailVerificationDto {
  @IsUUIDWithI18n()
  @ApiProperty()
  user_id: string;

  @IsStringWithI18n()
  @ApiProperty()
  token: string;
}

export class FindAccountDto {
  @ApiProperty()
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  phone: string;

  @ApiProperty()
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  countryCode: string;
}
export class PhoneVerificationDto {
  @ApiProperty({ example: '82' })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  @Matches(/^\d{1,4}$/, { message: 'Country code must be digits only' })
  countryCode: string;

  @ApiProperty({ example: '8166372489' })
  @IsStringWithI18n()
  @IsNotEmptyWithI18n()
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  phone: string;

  @IsStringWithI18n()
  @ApiProperty()
  otp_code: string;

  @IsEnumWithI18n(PhoneVerificationPurpose)
  @ApiProperty({
    enum: PhoneVerificationPurpose,
    enumName: 'PhoneVerificationPurpose',
  })
  purpose: PhoneVerificationPurpose;
}
export class InitiatePhoneVerificationDto {
  @ApiProperty({ example: '82' })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  @Matches(/^\d{1,4}$/, { message: 'Country code must be digits only' })
  countryCode: string;

  @ApiProperty({ example: '8166372489' })
  @IsStringWithI18n()
  @IsNotEmptyWithI18n()
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  phone: string;
}

export class InitiateResetPhoneVerificationDto {
  @IsUUIDWithI18n()
  @ApiProperty()
  user_id: string;

  @IsPhoneNumberWithI18n()
  @ApiProperty()
  phone: string;
}

export class PasswordResetRequestDto {
  @IsEmailWithI18n()
  @ApiProperty()
  email: string;
}

export class VerifyResetCodeDto {
  @ApiProperty()
  @IsEmailWithI18n()
  email: string;

  @ApiProperty()
  @IsStringWithI18n()
  otpCode: string;

  @ApiProperty()
  @LengthWithI18n(6, 100)
  @IsStringWithI18n()
  newPassword: string;
}

export class PasswordResetDto {
  @IsStringWithI18n()
  @ApiProperty()
  reset_token: string;

  @LengthWithI18n(6, 100)
  @IsStringWithI18n()
  @ApiProperty()
  new_password: string;
}
