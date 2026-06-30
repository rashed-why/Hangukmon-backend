import { IsString, IsNotEmpty, Matches, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// update-password.dto.ts
export class UpdatePasswordDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  newPassword: string;
}

// update-name.dto.ts
export class UpdateNameDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  full_name: string;
}

// update-phone.dto.ts
export class UpdatePhoneDto {
  @ApiProperty({ example: '82' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{1,4}$/, { message: 'Country code must be digits only' })
  countryCode: string;

  @ApiProperty({ example: '8166372489' })
  @IsString()
  @MaxLength(200)
  @IsNotEmpty()
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  phone: string;
}

export class UpdateProfilePictureDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Upload image file',
  })
  image?: any;

}
