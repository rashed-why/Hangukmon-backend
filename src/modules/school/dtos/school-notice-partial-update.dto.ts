import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TransformToDtoArray } from '../../common/decorators/transform-to-dto-array.decorator';

class UpdateKeyValueDto {
  @IsString()
  key: string;

  @IsString()
  value: string;
}

export class PartialUpdateSchoolNoticeDto {
  @ApiPropertyOptional({
    description:
      'Key-value pairs to update fields like title, title_en, title_vi',
    type: [UpdateKeyValueDto],
    example: [
      { key: 'title', value: '신규 공지 제목' },
      { key: 'title_en', value: 'New Notice Title (EN)' },
      { key: 'title_vi', value: 'Tiêu đề Thông báo Mới (VI)' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateKeyValueDto)
  @TransformToDtoArray(UpdateKeyValueDto)
  updates?: UpdateKeyValueDto[];

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload notice attachment',
  })
  @IsOptional()
  attachments?: string[];

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload documenation forms',
  })
  @IsOptional()
  documentationForms?: string[];

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'New image file to replace the existing one',
  })
  @IsOptional()
  image?: any;
}

export class PartialUpdateSchoolDto {
  @ApiPropertyOptional({
    description:
      'Key-value pairs to update fields like title, title_en, title_vi',
    type: [UpdateKeyValueDto],
    example: [
      { key: 'title', value: '신규 공지 제목' },
      { key: 'title_en', value: 'New Notice Title (EN)' },
      { key: 'title_vi', value: 'Tiêu đề Thông báo Mới (VI)' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateKeyValueDto)
  @TransformToDtoArray(UpdateKeyValueDto)
  updates?: UpdateKeyValueDto[];

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'New image file to replace the existing one',
  })
  @IsOptional()
  images?: any;
}
