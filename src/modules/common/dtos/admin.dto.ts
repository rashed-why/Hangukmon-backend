// dto/admin-enable.dto.ts
import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AdminDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  password: string;
}
export class AdminWithdrawMembershipDto {
  @ApiProperty({
    description: 'Password of the admin withdrawing the membership',
  })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    description: 'ID of the user whose membership should be withdrawn',
  })
  @IsString()
  @IsNotEmpty()
  userId: string;
}
