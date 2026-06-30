import { ApiProperty } from '@nestjs/swagger';

export class StudyAbroadChecklistOutputDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  preparing: number;

  @ApiProperty()
  admission: number;

  @ApiProperty()
  visa: number;

  @ApiProperty()
  entry: number;

  @ApiProperty()
  school: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class CorporateChecklistOutputDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  determination: number;

  @ApiProperty()
  public_notice: number;

  @ApiProperty()
  visa: number;

  @ApiProperty()
  entry: number;

  @ApiProperty()
  corporate: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
