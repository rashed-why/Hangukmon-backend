import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsStringWithI18n,
  IsNotEmptyWithI18n,
  IsNumberWithI18n,
} from '../../common/helpers/validation.helpers';
import { Matches, IsOptional } from 'class-validator';
import { UserBaseInput } from '../../common/dtos/user-base-input.dto';
export class CorporateInputDto extends UserBaseInput {
  // ---- Korean (required) ----
  @ApiProperty({ example: '삼성전자' }) // Samsung Electronics
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  name: string;

  @ApiProperty({ example: '안녕하세요, 우리는 기술 혁신을 선도합니다.' })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  greetings: string;

  @ApiProperty({ example: '서울특별시 강남구 테헤란로 123' })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  address: string;

  @ApiProperty({
    example: '1990년에 설립되어, 우리는 지속적인 성장을 이루고 있습니다.',
  })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  history: string;

  @ApiProperty()
  @IsStringWithI18n()
  corporate_requirement: string;

  @ApiPropertyOptional()
  @IsStringWithI18n()
  @IsOptional()
  corporate_requirement_en?: string;

  @ApiPropertyOptional()
  @IsStringWithI18n()
  @IsOptional()
  corporate_requirement_vi?: string;

  // ---- English (optional) ----
  @ApiPropertyOptional({ example: 'Samsung Electronics' })
  @IsStringWithI18n()
  name_en?: string;

  @ApiPropertyOptional({
    example: 'Hello, we lead in technological innovation.',
  })
  @IsStringWithI18n()
  greetings_en?: string;

  @ApiPropertyOptional({ example: '123, Teheran-ro, Gangnam-gu, Seoul' })
  @IsStringWithI18n()
  address_en?: string;

  @ApiPropertyOptional({
    example: 'Founded in 1990, we have achieved steady growth over the years.',
  })
  @IsStringWithI18n()
  history_en?: string;

  // ---- Vietnamese (optional) ----
  @ApiPropertyOptional({ example: 'Điện tử Samsung' })
  @IsStringWithI18n()
  name_vi?: string;

  @ApiPropertyOptional({
    example: 'Xin chào, chúng tôi dẫn đầu trong đổi mới công nghệ.',
  })
  @IsStringWithI18n()
  greetings_vi?: string;

  @ApiPropertyOptional({ example: '123, đường Teheran, quận Gangnam, Seoul' })
  @IsStringWithI18n()
  address_vi?: string;

  @ApiPropertyOptional({ example: '123 Gangnam-daero, Seoul, South Korea' })
  @IsStringWithI18n()
  street?: string;

  @ApiPropertyOptional({
    example: 'Được thành lập năm 1990, chúng tôi đã phát triển không ngừng.',
  })
  @IsStringWithI18n()
  history_vi?: string;

  // ---- Non-translatable fields (required) ----
  @ApiPropertyOptional({ example: 'Seoul' })
  @IsStringWithI18n()
  region?: string;

  @ApiProperty({ example: '102030405' })
  @IsStringWithI18n()
  @IsNotEmptyWithI18n()
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'https://www.samsung.com' })
  @IsStringWithI18n()
  @IsOptional()
  homepage?: string;

  @ApiPropertyOptional({ example: '50000 workers' })
  @IsStringWithI18n()
  @IsOptional()
  numberOfEmployees: string;

  @ApiProperty({ example: 'Lee Jae-yong' })
  @IsNotEmptyWithI18n()
  @IsStringWithI18n()
  representativeName: string;

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload corporate images (thumbnails)',
  })
  @IsOptional()
  images?: any;
}
