import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserRoleOutput } from '../../user/dtos/user-role-output.dto';
import { UserProfileOutput } from '../../user/dtos/user-profile-output.dto';
import { UserOutputAuth } from '../../user/dtos/user-output.dto';

export class AuthTokenOutput {
  @Expose()
  @ApiProperty()
  user: UserOutputAuth;

  @Expose()
  @ApiProperty()
  accessToken: string;

  @Expose()
  @ApiProperty()
  refreshToken: string;

  @Expose()
  @ApiProperty()
  accessTokenExpiresAt: Date;

  @Expose()
  @ApiProperty()
  refreshTokenExpiresAt: Date;
}

export class UserAccessTokenClaims {
  @Expose()
  id: string;
  @Expose()
  @Type(() => UserRoleOutput)
  @ApiProperty({ type: UserRoleOutput })
  roles: UserRoleOutput;
  @Expose()
  email: string;
  @Expose()
  is_verified: boolean;
  @Expose()
  is_disabled: boolean;

  @Expose()
  @Type(() => UserProfileOutput)
  profile?: UserProfileOutput;
}

export class UserRefreshTokenClaims {
  id: string;
}
