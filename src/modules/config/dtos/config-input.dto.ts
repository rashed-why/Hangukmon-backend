import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, IsNotEmpty } from 'class-validator';
import { ValidationMessage } from '../../common/constants/validation-messages';
export class ConfigInput {
  @ApiProperty({ description: 'The key of the configuration' })
  @IsString({ message: ValidationMessage.isString })
  @IsNotEmpty({ message: ValidationMessage.required })
  key: string;

  @ApiProperty({ description: 'The value of the configuration' })
  @IsNotEmpty({ message: ValidationMessage.required })
  value: string;

  @ApiProperty({
    description: 'Description of the configuration',
    required: false,
  })
  @IsOptional()
  @IsString({ message: ValidationMessage.isString })
  description?: string;

  @ApiProperty({
    description: 'Whether the configuration is active',
    required: false,
  })
  @IsOptional()
  @IsBoolean({ message: ValidationMessage.isBoolean })
  isActive?: boolean;
}
