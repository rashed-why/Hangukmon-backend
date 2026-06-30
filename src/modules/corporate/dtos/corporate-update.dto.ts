import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsArray,
  IsString,
  IsNotEmpty,
  Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';
import {
  IsStringWithI18n,
  IsNumberWithI18n,
} from '../../common/helpers/validation.helpers';
import { UserBaseUpdate } from '../../common/dtos/user-base-input.dto';

export class CorporateUpdateDto extends UserBaseUpdate {
  // ---- Korean (required) ----
  @ApiPropertyOptional({ example: '삼성전자' }) // Samsung Electronics
  @IsStringWithI18n()
  name: string;

  @ApiPropertyOptional({
    example: '안녕하세요, 우리는 기술 혁신을 선도합니다.',
  })
  @IsOptional()
  @IsStringWithI18n()
  greetings: string;

  @ApiPropertyOptional({ example: '서울특별시 강남구 테헤란로 123' })
  @IsOptional()
  @IsStringWithI18n()
  address: string;

  @ApiPropertyOptional({ example: '123 Gangnam-daero, Seoul, South Korea' })
  @IsOptional()
  @IsStringWithI18n()
  street?: string;

  @ApiPropertyOptional({
    example: '1990년에 설립되어, 우리는 지속적인 성장을 이루고 있습니다.',
  })
  @IsOptional()
  @IsStringWithI18n()
  history: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  corporate_requirement: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  corporate_requirement_en?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStringWithI18n()
  corporate_requirement_vi?: string;

  // ---- English (optional) ----
  @ApiPropertyOptional({ example: 'Samsung Electronics' })
  @IsOptional()
  @IsStringWithI18n()
  name_en?: string;

  @ApiPropertyOptional({
    example: 'Hello, we lead in technological innovation.',
  })
  @IsOptional()
  @IsStringWithI18n()
  greetings_en?: string;

  @ApiPropertyOptional({ example: '123, Teheran-ro, Gangnam-gu, Seoul' })
  @IsOptional()
  @IsStringWithI18n()
  address_en?: string;

  @ApiPropertyOptional({
    example: 'Founded in 1990, we have achieved steady growth over the years.',
  })
  @IsOptional()
  @IsStringWithI18n()
  history_en?: string;

  // ---- Vietnamese (optional) ----
  @ApiPropertyOptional({ example: 'Điện tử Samsung' })
  @IsOptional()
  @IsStringWithI18n()
  name_vi?: string;

  @ApiPropertyOptional({
    example: 'Xin chào, chúng tôi dẫn đầu trong đổi mới công nghệ.',
  })
  @IsOptional()
  @IsStringWithI18n()
  greetings_vi?: string;

  @ApiPropertyOptional({ example: '123, đường Teheran, quận Gangnam, Seoul' })
  @IsOptional()
  @IsStringWithI18n()
  address_vi?: string;

  @ApiPropertyOptional({
    example: 'Được thành lập năm 1990, chúng tôi đã phát triển không ngừng.',
  })
  @IsOptional()
  @IsStringWithI18n()
  history_vi?: string;

  // ---- Non-translatable fields (required) ----
  @ApiPropertyOptional({ example: 'Seoul' })
  @IsOptional()
  @IsStringWithI18n()
  region: string;

  @ApiPropertyOptional({ example: '102030405' })
  @IsOptional()
  @IsStringWithI18n()
  @Matches(/^\d+$/, { message: 'Phone number must be digits only' })
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'https://www.samsung.com' })
  @IsOptional()
  @IsStringWithI18n()
  homepage: string;

  @ApiPropertyOptional({ example: '50000' })
  @IsOptional()
  @IsStringWithI18n()
  numberOfEmployees: string;

  @ApiPropertyOptional({ example: 'Lee Jae-yong' })
  @IsOptional()
  @IsStringWithI18n()
  representativeName: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for corporate images',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  images?: string[];
}
