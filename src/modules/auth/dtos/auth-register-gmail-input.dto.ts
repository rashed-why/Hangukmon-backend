import { ApiProperty } from '@nestjs/swagger';
import { MembershipType, ROLE } from '../../common/enums/user.enum';
import {
  IsStringWithI18n,
  IsNotEmptyWithI18n,
} from '../../common/helpers/validation.helpers';

export class continueWithGmailInput {
  @ApiProperty({
    description: 'Google OAuth ID token',
    example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjM...',
  })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  token: string;

  roles: ROLE[] = [ROLE.USER];

  membership_type: MembershipType = MembershipType.INDIVIDUAL;
}
