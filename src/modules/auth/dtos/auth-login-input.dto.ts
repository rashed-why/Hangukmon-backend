import { ApiProperty } from '@nestjs/swagger';
import {
  IsStringWithI18n,
  IsEmailWithI18n,
  IsNotEmptyWithI18n,
  MaxLengthWithI18n,
} from '../../common/helpers/validation.helpers';

export class LoginInput {
  @IsNotEmptyWithI18n()
  @ApiProperty()
  @IsEmailWithI18n()
  @MaxLengthWithI18n(200)
  email: string;

  @IsNotEmptyWithI18n()
  @ApiProperty()
  @IsStringWithI18n()
  password: string;
}
