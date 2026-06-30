import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';

export class MemoInputDto {
  @ApiProperty({
    description: 'The memo note content',
    example: 'Remember to submit the application by Friday',
  })
  @IsNotEmpty()
  @IsString()
  note: string;

  @ApiProperty({
    description: 'ID of the user this memo is attached to',
    required: true,
    default: '',
  })
  @IsOptional()
  @IsUUID()
  @Transform(({ value }) => (value === '' ? undefined : value))
  userId: string;
}
