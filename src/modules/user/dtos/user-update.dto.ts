import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ROLE, MembershipType } from '../../common/enums/user.enum';

export class UserUpdate {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsEnum(ROLE)
  roles?: ROLE;

  @IsOptional()
  @IsEnum(MembershipType)
  membership_type?: MembershipType;

  @IsOptional()
  @IsString()
  phone?: string;
}
