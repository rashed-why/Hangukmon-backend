import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  IsBoolean,
  IsDate,
} from 'class-validator';
import { Type, Expose, Transform } from 'class-transformer';
import {
  ROLE,
  MembershipType,
  PhoneVerificationPurpose,
  MembershipStatus,
  ProviderType,
} from '../../common/enums/user.enum';
import { UserProfileOutput } from './user-profile-output.dto';

// Sub DTOs
export class EmailVerificationOutput {
  @IsUUID()
  @Expose()
  id: string;

  @IsString()
  @Expose()
  token: string;

  @IsDate()
  @Expose()
  expires_at: Date;

  @IsOptional()
  @IsDate()
  @Expose()
  verified_at?: Date;
}

export class PhoneVerificationOutput {
  @IsUUID()
  @Expose()
  id: string;

  @IsString()
  @Expose()
  phone: string;

  @IsString()
  @Expose()
  otp_code: string;

  @IsEnum(PhoneVerificationPurpose)
  @Expose()
  purpose: PhoneVerificationPurpose;

  @IsDate()
  @Expose()
  expires_at: Date;

  @IsOptional()
  @IsDate()
  @Expose()
  verified_at?: Date;
}

export class UserAuthOutput {
  @IsUUID()
  @Expose()
  id: string;

  @IsString()
  @Expose()
  provider_user_id: string;

  @IsOptional()
  @IsString()
  @Expose()
  access_token?: string;

  @IsOptional()
  @IsString()
  @Expose()
  refresh_token?: string;

  @IsDate()
  @Expose()
  created_at: Date;

  @IsDate()
  @Expose()
  updated_at: Date;
}

export class LoginAttemptOutput {
  @IsUUID()
  @Expose()
  id: string;

  @IsString()
  @Expose()
  user_id: string;

  @IsBoolean()
  @Expose()
  is_locked: boolean;

  @IsDate()
  @Expose()
  last_attempt_at: Date;

  @IsDate()
  @Expose()
  locked_until: Date;
}

// Root DTO
export class UserOutput {
  @Expose()
  id: string;

  @Expose()
  adminId: string;

  @Expose()
  email: string;

  @Expose()
  phone: string;

  @Expose()
  primaryOccupation?: string;

  @Expose()
  totalMnthExperience?: string;

  @Expose()
  highestEducation?: string;

  @Expose()
  latestSchool?: string

  @Expose()
  roles: ROLE[];

  @Expose()
  membershipType: MembershipType;

  @Expose()
  membershipStatus: MembershipStatus;

  @Expose()
  isVerified: boolean;

  @Expose()
  isDisabled: boolean;

  @Expose()
  providerType?: ProviderType;

  @Expose()
  is_new_user: boolean = false;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  lastLoginAt?: Date;

  @Expose()
  @Type(() => UserProfileOutput)
  profile: UserProfileOutput;

  @Expose()
  @Type(() => EmailVerificationOutput)
  emailVerifications: EmailVerificationOutput[];

  @Expose()
  @Type(() => PhoneVerificationOutput)
  phoneVerifications: PhoneVerificationOutput[];

  @Expose()
  @Type(() => UserAuthOutput)
  authProviders: UserAuthOutput[];
}

export class UserOutputAuth {
  @Expose()
  id: string;

  @Expose()
  adminId: string;

  @Expose()
  email: string;

  @Expose()
  phone: string;

  @Expose()
  primaryOccupation?: string;

  @Expose()
  totalMnthExperience?: string;

  @Expose()
  highestEducation?: string;

  @Expose()
  latestSchool?: string

  @Expose()
  roles: ROLE[];

  @Expose()
  membershipType: MembershipType;

  @Expose()
  membershipStatus: MembershipStatus;

  @Expose()
  isVerified: boolean;

  @Expose()
  isDisabled: boolean;

  @Expose()
  providerType?: ProviderType;

  @Expose()
  is_new_user: boolean = false;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  lastLoginAt?: Date;

  @Expose()
  agreeToAllTerms: boolean;

  @Expose()
  agreeToMarketing: boolean;

  @Expose()
  agreeToPersonalInfoUse: boolean;

  @Expose()
  @Type(() => UserProfileOutput)
  profile: UserProfileOutput;

  @Expose()
  @Type(() => UserAuthOutput)
  authProviders: UserAuthOutput[];
}
export class UserOutputSlim {
  @Expose()
  id: string;

  @Expose()
  adminId: string;

  @Expose()
  email: string;

  @Expose()
  phone: string;

  @Expose()
  gender: string;

  @Expose()
  dob: string;

  @Expose()
  membershipStatus: MembershipStatus;

  @Expose()
  study_apllication_count: string;

  @Expose()
  job_application_count: string;

  @Expose()
  job_seeker_score: number;

  @Expose()
  job_seeker_status: boolean;

  @Expose()
  roles: ROLE[];

  @Expose()
  membershipType: MembershipType;

  @Expose()
  isVerified: boolean;

  @Expose()
  isDisabled: boolean;

  @Expose()
  providerType?: ProviderType;

  @Expose()
  @Transform(({ obj }) => obj.agreeToAllTerms)
  agreeToAllTerms: boolean;

  @Expose()
  @Transform(({ obj }) => obj.agreeToMarketing)
  agreeToMarketing: boolean;

  @Expose()
  @Transform(({ obj }) => obj.agreeToPersonalInfoUse)
  agreeToPersonalInfoUse: boolean;

  @Expose()
  lastLoginAt?: Date;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  @Type(() => UserProfileOutput)
  profile: UserProfileOutput;
}
