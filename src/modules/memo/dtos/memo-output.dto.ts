import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class MemoOutputDto {
  @ApiProperty({})
  @Expose()
  id: string;

  @ApiProperty({})
  @Expose()
  note: string;

  @ApiProperty({})
  @Expose()
  userId: string;

  @ApiProperty({})
  @Expose()
  @Transform(({ obj }) => obj.creator?.id)
  creatorId: string;

  @ApiProperty({})
  @Expose()
  @Transform(({ obj }) => obj.creator?.profile?.full_name)
  creatorName: string;

  @ApiProperty({})
  @Expose()
  createdAt: Date;

  @ApiProperty({})
  @Expose()
  updatedAt: Date;
}
