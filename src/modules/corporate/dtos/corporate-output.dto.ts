import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserBaseOutput } from '../../common/dtos/user-base-output.dto';

export class CorporateOutputDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  @Type(() => UserBaseOutput)
  subscriber: UserBaseOutput;

  // ---- Korean (default) ----
  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  greetings: string;

  @ApiProperty()
  @Expose()
  address: string;

  @ApiProperty()
  @Expose()
  street: string;

  @ApiProperty()
  @Expose()
  history: string;

  @ApiProperty()
  @Expose()
  corporate_requirement: string;

  @ApiProperty()
  @Expose()
  corporate_requirement_en: string;

  @ApiProperty()
  @Expose()
  corporate_requirement_vi: string;

  // ---- English ----
  @ApiProperty()
  @Expose()
  name_en: string;

  @ApiProperty()
  @Expose()
  greetings_en: string;

  @ApiProperty()
  @Expose()
  address_en: string;

  @ApiProperty()
  @Expose()
  history_en: string;

  // ---- Vietnamese ----
  @ApiProperty()
  @Expose()
  name_vi: string;

  @ApiProperty()
  @Expose()
  greetings_vi: string;

  @ApiProperty()
  @Expose()
  address_vi: string;

  @ApiProperty()
  @Expose()
  history_vi: string;

  // ---- Non-translatable fields ----
  @ApiProperty()
  @Expose()
  region: string;

  @ApiProperty()
  @Expose()
  phoneNumber: string;

  @ApiProperty()
  @Expose()
  homepage?: string;

  @ApiProperty()
  @Expose()
  numberOfEmployees?: string;

  @ApiProperty()
  @Expose()
  representativeName: string;

  @ApiPropertyOptional()
  @Expose()
  images?: string[];

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
