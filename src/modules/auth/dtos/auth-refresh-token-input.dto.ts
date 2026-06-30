import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmptyWithI18n } from '../../common/helpers/validation.helpers';

export class RefreshTokenInput {
  @IsNotEmptyWithI18n()
  @ApiProperty()
  refreshToken: string;
}
