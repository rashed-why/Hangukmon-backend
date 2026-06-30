import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, ValidateNested } from 'class-validator';
import {
  IsEnumWithI18n,
  IsStringWithI18n,
  IsArrayWithI18n,
  IsPersonalHistoryRange,
} from '../../common/helpers/validation.helpers';
import { Transform, Type } from 'class-transformer';
import {
  PersonalHistory,
  GraduationCategory,
  Occupation,
  SituationEnum,
  ExposeEnum,
  JobNoticeTypeEnum,
} from '../enums/corporate.enums';
import { TransformToDtoArray } from '../../common/decorators/transform-to-dto-array.decorator';



class AdditionalDocumentDto {
  @ApiProperty()
  @IsStringWithI18n()
  name: string;

  @ApiProperty()
  @IsStringWithI18n()
  description: string;
}

export class CorporateNoticeInputDto {
  @ApiProperty({ example: 'b923e0dc-4e8a-4c9a-a745-38ed4d7b2e3d' })
  @IsUUID()
  corporateId: string;

  @ApiProperty({ enum: JobNoticeTypeEnum })
  @IsEnumWithI18n(JobNoticeTypeEnum)
  type: JobNoticeTypeEnum;

  // -------------------- Korean (Default) --------------------

  @ApiProperty({ example: '2025년 삼성전자 연례 실적 발표' })
  @IsStringWithI18n()
  title: string;

  @ApiProperty({ example: '<p>삼성전자는 2025년 1분기 실적을 발표합니다.</p>' })
  @IsStringWithI18n()
  intro: string;

  @ApiProperty({
    example:
      '<p>2025년 4월 30일 예정된 실적 발표는 매출, 영업이익, 부문별 성과 등을 포함합니다.</p>',
  })
  @IsStringWithI18n()
  details: string;

  @ApiPropertyOptional({
    example: '<ul><li>재무 보고서</li><li>이사회 회의록</li></ul>',
  })
  @IsOptional()
  @IsStringWithI18n()
  requiredExperience?: string;

  @ApiPropertyOptional({
    example: '<ul><li>주주 보고서</li><li>분기 실적 요약서</li></ul>',
  })
  @IsOptional()
  @IsStringWithI18n()
  requiredDocuments?: string;

  @ApiPropertyOptional({
    example: '<p>감사 기준에 따라 제출 요건을 충족해야 합니다.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  qualifications?: string;

  @ApiPropertyOptional({ example: '<p>지속가능경영에 기여한 부서 우대</p>' })
  @IsOptional()
  @IsStringWithI18n()
  preferentialTreatments?: string;

  @ApiPropertyOptional({ example: '<p>사내 복지 및 성과 보상 제도 적용</p>' })
  @IsOptional()
  @IsStringWithI18n()
  benefitsAndWelfare?: string;

  @ApiPropertyOptional({
    example: '<p>내부 승진 및 평가 기준에 따른 반영 예정</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  employmentSelection?: string;

  @ApiPropertyOptional({ example: '<p>address</p>' })
  @IsOptional()
  @IsStringWithI18n()
  address?: string;

  // -------------------- English (Optional) --------------------

  @ApiPropertyOptional({
    example: 'Samsung Electronics 2025 Annual Earnings Announcement',
  })
  @IsOptional()
  @IsStringWithI18n()
  title_en?: string;

  @ApiPropertyOptional({
    example:
      '<p>Samsung will release its Q1 2025 earnings report on April 30.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  intro_en?: string;

  @ApiPropertyOptional({
    example:
      '<p>The report will include details on revenue, operating profit, and performance by business unit.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  details_en?: string;

  @ApiPropertyOptional({
    example:
      '<ul><li>Financial statements</li><li>Board meeting summary</li></ul>',
  })
  @IsOptional()
  @IsStringWithI18n()
  requiredExperience_en?: string;

  @ApiPropertyOptional({
    example: '<ul><li>Investor summary</li><li>Q1 earnings brief</li></ul>',
  })
  @IsOptional()
  @IsStringWithI18n()
  requiredDocuments_en?: string;

  @ApiPropertyOptional({
    example: '<p>Documents must meet corporate auditing standards.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  qualifications_en?: string;

  @ApiPropertyOptional({
    example:
      '<p>Departments contributing to ESG goals may receive preference.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  preferentialTreatments_en?: string;

  @ApiPropertyOptional({
    example:
      '<p>Employee welfare and performance bonus schemes will apply.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  benefitsAndWelfare_en?: string;

  @ApiPropertyOptional({
    example:
      '<p>Will be reflected in internal promotion and evaluation processes.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  employmentSelection_en?: string;

  @ApiPropertyOptional({ example: '<p>address en</p>' })
  @IsOptional()
  @IsStringWithI18n()
  address_en?: string;

  // -------------------- Vietnamese (Optional) --------------------

  @ApiPropertyOptional({
    example: 'Thông báo lợi nhuận năm 2025 của Samsung Electronics',
  })
  @IsOptional()
  @IsStringWithI18n()
  title_vi?: string;

  @ApiPropertyOptional({
    example:
      '<p>Samsung sẽ công bố báo cáo tài chính quý 1 năm 2025 vào ngày 30 tháng 4.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  intro_vi?: string;

  @ApiPropertyOptional({
    example:
      '<p>Báo cáo sẽ bao gồm doanh thu, lợi nhuận hoạt động và hiệu suất theo từng bộ phận.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  details_vi?: string;

  @ApiPropertyOptional({
    example:
      '<ul><li>Báo cáo tài chính</li><li>Biên bản họp hội đồng quản trị</li></ul>',
  })
  @IsOptional()
  @IsStringWithI18n()
  requiredExperience_vi?: string;

  @ApiPropertyOptional({
    example:
      '<ul><li>Bản tóm tắt dành cho nhà đầu tư</li><li>Bản tin quý 1</li></ul>',
  })
  @IsOptional()
  @IsStringWithI18n()
  requiredDocuments_vi?: string;

  @ApiPropertyOptional({
    example: '<p>Tài liệu phải đáp ứng tiêu chuẩn kiểm toán của công ty.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  qualifications_vi?: string;

  @ApiPropertyOptional({
    example:
      '<p>Ưu tiên cho các bộ phận đóng góp vào mục tiêu phát triển bền vững.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  preferentialTreatments_vi?: string;

  @ApiPropertyOptional({
    example: '<p>Áp dụng chế độ phúc lợi và thưởng hiệu suất.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  benefitsAndWelfare_vi?: string;

  @ApiPropertyOptional({
    example:
      '<p>Sẽ được xem xét trong quy trình thăng chức và đánh giá nội bộ.</p>',
  })
  @IsOptional()
  @IsStringWithI18n()
  employmentSelection_vi?: string;

  @ApiPropertyOptional({ example: '<p>address vi</p>' })
  @IsOptional()
  @IsStringWithI18n()
  address_vi?: string;

  // -------------------- Other Fields --------------------

  @ApiProperty({ example: '2025-04-30' })
  @IsStringWithI18n()
  deadlineStart: string;

  @ApiProperty({ example: '2025-04-30' })
  @IsStringWithI18n()
  deadlineEnd: string;

  @ApiProperty({ example: 'Seoul' })
  @IsStringWithI18n()
  region: string;

  @ApiPropertyOptional({
    description:
      'An array of key-value pairs representing additional documents required by the school. ' +
      'Each object should include a "key" as the document name (e.g., "parental consent form") ' +
      'and a "value" as the document description (e.g., "Must be signed by both parents").',
    type: [AdditionalDocumentDto],
    example: [
      {
        name: 'parentalConsentForm',
        description: 'Must be signed by both parents',
      },
      {
        name: 'sponsorLetter',
        description: 'From a recognized organization or guardian',
      },
    ],
  })
  @IsOptional()
  @IsArrayWithI18n()
  @ValidateNested({ each: true })
  @Type(() => AdditionalDocumentDto)
  @TransformToDtoArray(AdditionalDocumentDto)
  additionalDocuments?: AdditionalDocumentDto[];

  @ApiProperty({ enum: GraduationCategory })
  @IsEnumWithI18n(GraduationCategory)
  education: GraduationCategory;

  @ApiProperty({
    example: '1_year - 2_years',
    description: 'Years of experience required (e.g. "newbie", "1_year - 2_years", "2_years - 5_years", "unrelated")',
  })
  @IsPersonalHistoryRange()
  personalHistory: string;

  @ApiProperty({
    enum: Occupation,
    isArray: true,
  })
  @IsArrayWithI18n()
  @IsEnumWithI18n(Occupation, { each: true })
  @Type(() => String)
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (Array.isArray(value)) return value;
    return value.split(',').map((v: string) => v.trim());
  })
  occupation: Occupation[];

  @ApiProperty({ enum: ExposeEnum })
  @IsEnumWithI18n(ExposeEnum)
  expose: ExposeEnum;

  @ApiProperty({ enum: SituationEnum })
  @IsEnumWithI18n(SituationEnum)
  situation: SituationEnum;

  // -------------------- Attachments --------------------

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload Korean attachments',
  })
  @IsOptional()
  attachments?: string[];

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload documentation forms',
  })
  @IsOptional()
  documentationForms?: string[];

  @ApiPropertyOptional({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Upload corporate notice images (thumbnails)',
  })
  @IsOptional()
  image: any;
}
