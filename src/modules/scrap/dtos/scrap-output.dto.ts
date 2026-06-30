import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { Specialities } from '../../school/enums/school.enums';

export class ScrapOutputDto {
  @ApiProperty()
  @Expose()
  id: string;

  // ─── School Info ────────────────────────────────────────────
  @ApiProperty({ required: false })
  @Expose()
  schoolId?: string;

  @ApiProperty({ required: false })
  @Expose()
  schoolName?: string;

  @ApiProperty({ required: false })
  @Expose()
  schoolName_en?: string;

  @ApiProperty({ required: false })
  @Expose()
  schoolName_vi?: string;

  @ApiProperty({ required: false })
  @Expose()
  schoolIntroduction?: string;

  @ApiProperty({ required: false })
  @Expose()
  schoolIntroduction_en?: string;

  @ApiProperty({ required: false })
  @Expose()
  schoolIntroduction_vi?: string;

  @ApiProperty({ required: false })
  @Expose()
  schoolRegion?: string;

  @ApiProperty({ required: false })
  @Expose()
  schoolImages?: string[];

  // ─── Corporate Info ────────────────────────────────────────────
  @ApiProperty({ required: false })
  @Expose()
  corporateId?: string;

  @ApiProperty({ required: false })
  @Expose()
  corporateName?: string;

  @ApiProperty({ required: false })
  @Expose()
  corporateName_en?: string;

  @ApiProperty({ required: false })
  @Expose()
  corporateName_vi?: string;

  @ApiProperty({ required: false })
  @Expose()
  corporateIntroduction?: string;

  @ApiProperty({ required: false })
  @Expose()
  corporateIntroduction_en?: string;

  @ApiProperty({ required: false })
  @Expose()
  corporateIntroduction_vi?: string;

  @ApiProperty({ required: false })
  @Expose()
  corporateRegion?: string;

  @ApiProperty({ required: false })
  @Expose()
  corporateImages?: string[];

  @ApiProperty({ required: false })
  @Expose()
  images?: string[];

  // ─── Notice Info (Optional: can be added similarly) ──────────
  @ApiProperty({ required: false })
  @Expose()
  noticeId?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeTitle?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeTitle_en?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeTitle_vi?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeRegion?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeExperience?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeExperience_en?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeExperience_vi?: string;

  @ApiProperty({ required: false })
  @Expose()
  specialities?: Specialities[];

  @ApiProperty({ required: false })
  @Expose()
  noticeSchoolName?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeAddress?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeAddress_en?: string;

  @ApiProperty({ required: false })
  @Expose()
  noticeAddress_vi?: string;

  @ApiProperty({ nullable: true })
  @Expose()
  noticeImage?: string[];

  @Expose()
  noticeType?: string;

  // ─── User Info ───────────────────────────────────────────────
  @ApiProperty()
  @Expose()
  userId: string;

  @ApiProperty()
  @Expose()
  FullName: string;

  @ApiProperty()
  @Expose()
  createdAt?: Date | null;

  @ApiProperty()
  @Expose()
  viewedAt?: Date | null;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}

export class ScrapGroupedOutputDto {
  @ApiProperty({ type: [ScrapOutputDto] })
  schoolScraps: ScrapOutputDto[];

  @ApiProperty({ type: [ScrapOutputDto] })
  noticeScraps: ScrapOutputDto[];

  @ApiProperty({ type: [ScrapOutputDto] })
  corporateScraps: ScrapOutputDto[];

  @ApiProperty({ type: [ScrapOutputDto] })
  recentlyViewed: ScrapOutputDto[];
}
