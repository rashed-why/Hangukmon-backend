import { ApiProperty } from '@nestjs/swagger';
import { SchoolImageOutputDto } from './school-image-output.dto';
import { Expose, Type } from 'class-transformer';
import { UserBaseOutput } from '../../common/dtos/user-base-output.dto';

export class SchoolOutputDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  @Type(() => UserBaseOutput)
  subscriber: UserBaseOutput;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  name_en: string;

  @ApiProperty()
  @Expose()
  name_vi: string;

  @ApiProperty()
  @Expose()
  school_requirement: string;

  @ApiProperty()
  @Expose()
  school_requirement_en: string;

  @ApiProperty()
  @Expose()
  school_requirement_vi: string;

  @ApiProperty()
  @Expose()
  region: string;

  @ApiProperty()
  @Expose()
  introduction: string;

  @ApiProperty()
  @Expose()
  introduction_en: string;

  @ApiProperty()
  @Expose()
  introduction_vi: string;

  @ApiProperty()
  @Expose()
  address: string;

  @ApiProperty()
  @Expose()
  street: string;

  @ApiProperty()
  @Expose()
  countryCode: string;

  @ApiProperty()
  @Expose()
  phoneNumber: string;

  @ApiProperty()
  @Expose()
  websiteUrl?: string;

  @ApiProperty()
  @Expose()
  popularDepartments: string;

  @ApiProperty()
  @Expose()
  popularDepartments_en: string;

  @ApiProperty()
  @Expose()
  popularDepartments_vi: string;

  @ApiProperty()
  @Expose()
  characteristics: string;

  @ApiProperty()
  @Expose()
  characteristics_en: string;

  @ApiProperty()
  @Expose()
  characteristics_vi: string;

  @ApiProperty()
  @Expose()
  employmentRate: string;

  @ApiProperty()
  @Expose()
  freshmanCompetitionRate: string;

  @ApiProperty()
  @Expose()
  numberOfRecruits: number;

  @ApiProperty()
  @Expose()
  numberOfApplicants: number;

  @ApiProperty({ type: () => [SchoolImageOutputDto] })
  @Expose()
  @Type(() => SchoolImageOutputDto)
  images: SchoolImageOutputDto[];

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
