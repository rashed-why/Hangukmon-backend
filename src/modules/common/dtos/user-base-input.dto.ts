import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, Length, Matches } from 'class-validator';
import {
  MembershipStatus,
  MembershipType,
  ROLE,
} from '../../common/enums/user.enum';
import {
  IsStringWithI18n,
  IsEnumWithI18n,
  LengthWithI18n,
  IsEmailWithI18n,
  IsNotEmptyWithI18n,
  MaxLengthWithI18n,
  IsBooleanWithI18n,
  IsUUIDWithI18n,
  IsArrayWithI18n,
} from '../../common/helpers/validation.helpers';
import { Transform } from 'class-transformer';

export class UserBaseInput {
  @ApiProperty()
  @IsNotEmptyWithI18n()
  @MaxLengthWithI18n(100)
  @IsStringWithI18n()
  userName: string;

  @ApiProperty({ example: '82' })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  @Matches(/^\d{1,4}$/, { message: 'Country code must be digits only' })
  userCountryCode: string;

  @ApiProperty({ example: '8166372489' })
  @IsStringWithI18n()
  @MaxLengthWithI18n(200)
  @IsNotEmptyWithI18n()
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  userPhoneNumber: string;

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

  @ApiProperty({
    description: 'Membership Status',
    enum: MembershipStatus,
  })
  @IsEnumWithI18n(MembershipStatus)
  membership_status?: MembershipStatus;

  @ApiProperty({
    example: true,
    description: 'User agrees to all terms and conditions (required)',
  })
  @IsNotEmptyWithI18n()
  @IsBooleanWithI18n()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  agreeToAllTerms: boolean;

  @ApiProperty({
    example: true,
    description: 'User agrees to receive marketing information',
  })
  @IsNotEmptyWithI18n()
  @IsBooleanWithI18n()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  agreeToMarketing: boolean;

  @ApiProperty({
    example: true,
    description:
      'User agrees to collection and use of personal info for advertising',
  })
  @IsNotEmptyWithI18n()
  @IsBooleanWithI18n()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  agreeToPersonalInfoUse: boolean;
}

export class UserBaseUpdate extends PartialType(UserBaseInput) {
  @ApiProperty()
  @IsUUIDWithI18n()
  @IsNotEmptyWithI18n()
  userId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Length(6, 100)
  @Transform(({ value }) => (value === '' ? undefined : value))
  password?: string;
}

export class AdminUserBaseInput extends UserBaseInput {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Upload image file',
  })
  image?: any;
}

export class AdminUserBaseUpdate {
  @ApiPropertyOptional()
  @IsOptional()
  @MaxLengthWithI18n(100)
  @IsStringWithI18n()
  @Transform(({ value }) => (value === '' ? undefined : value))
  userName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmailWithI18n()
  @MaxLengthWithI18n(200)
  @Transform(({ value }) => (value === '' ? undefined : value))
  email?: string;

  @ApiPropertyOptional({ example: '82' })
  @IsOptional()
  @IsStringWithI18n()
  @Matches(/^\d{1,4}$/, { message: 'Country code must be digits only' })
  @Transform(({ value }) => (value === '' ? undefined : value))
  userCountryCode?: string;

  @ApiPropertyOptional({ example: '8166372489' })
  @IsOptional()
  @IsStringWithI18n()
  @MaxLengthWithI18n(200)
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  @Transform(({ value }) => (value === '' ? undefined : value))
  userPhoneNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Length(6, 100)
  @Transform(({ value }) => (value === '' ? undefined : value))
  password?: string;

  @ApiPropertyOptional({
    description: 'User roles',
    enum: ROLE,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (Array.isArray(value)) return value;
    return value.split(',').map((v: string) => v.trim());
  })
  roles?: ROLE[];

  @ApiPropertyOptional({
    description: 'Membership Type',
    enum: MembershipType,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true || undefined)
  membership_type?: MembershipType;

  @ApiPropertyOptional({
    example: true,
    description: 'User agrees to all terms and conditions (required)',
  })
  @IsOptional()
  @IsBooleanWithI18n()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  agreeToAllTerms?: boolean;

  @ApiPropertyOptional({
    example: true,
    description: 'User agrees to receive marketing information',
  })
  @IsOptional()
  @IsBooleanWithI18n()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  agreeToMarketing?: boolean;

  @ApiPropertyOptional({
    example: true,
    description:
      'User agrees to collection and use of personal info for advertising',
  })
  @IsOptional()
  @IsBooleanWithI18n()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  agreeToPersonalInfoUse?: boolean;

  @ApiPropertyOptional({
    description: 'File URLs for user image',
  })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsStringWithI18n()
  profileImageUrl?: string;
}
