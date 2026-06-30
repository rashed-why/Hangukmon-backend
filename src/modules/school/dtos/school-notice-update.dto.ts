import { ApiPropertyOptional, PartialType, OmitType } from '@nestjs/swagger';
import { SchoolNoticeInputDto } from './school-notice-input.dto';
import { IsOptional, IsArray, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class NoticeUpdateBase extends OmitType(SchoolNoticeInputDto, [
  'attachments',
  'documentationForms',
  'image',
] as const) {}

export class SchoolNoticeUpdateDto extends PartialType(NoticeUpdateBase) {
  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for notice attachments',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for notice documentationForms',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  documentationForms?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'File URLs for notice images',
  })
  @IsOptional()
  @Transform(({ value }) => {
    return value.split(',').map((id: string) => id.trim());
  })
  @IsArray()
  @IsString({ each: true })
  image?: string[];
}
