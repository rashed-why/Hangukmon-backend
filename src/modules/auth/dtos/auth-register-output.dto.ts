import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

import { ROLE } from '../../common/enums/user.enum';

export class RegisterOutput {
  @Expose()
  @ApiProperty()
  id: number;

  @Expose()
  @ApiProperty()
  name: string;

  @Expose()
  @ApiProperty()
  phone: string;

  @Expose()
  @ApiProperty({ example: ROLE.USER })
  roles: ROLE;

  @Expose()
  @ApiProperty()
  email: string;

  @Expose()
  @ApiProperty()
  is_disabled: boolean;

  @Expose()
  @ApiProperty()
  is_verified: boolean;

  @Expose()
  @ApiProperty()
  createdAt: string;

  @Expose()
  @ApiProperty()
  updatedAt: string;
}
