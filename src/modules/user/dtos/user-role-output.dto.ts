// dtos/user-role-output.dto.ts
import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ROLE } from '../../common/enums/user.enum';

export class UserRoleOutput {
  @Expose()
  @ApiProperty({ enum: ROLE })
  roles: ROLE[];
}
