import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { MembershipType, ROLE, MembershipStatus } from '../../common/enums/user.enum';

export class UserBaseOutput {
  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.id)
  userId: string;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.profile?.full_name)
  userName: string;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.profile?.country_code)
  country_code: string;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.profile?.phone)
  phone: string;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty({
    enum: ROLE,
    isArray: true,
  })
  @Expose()
  roles: ROLE[];

  @ApiProperty()
  @Expose()
  membershipType?: MembershipType;

  @ApiProperty()
  @Expose()
  membershipStatus?: MembershipStatus;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.lastSuccessfulLogin)
  lastLoginAt?: string;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.street)
  street?: string;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.agreeToAllTerms)
  agreeToAllTerms: boolean;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.agreeToMarketing)
  agreeToMarketing: boolean;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => obj.agreeToPersonalInfoUse)
  agreeToPersonalInfoUse: boolean;
}
