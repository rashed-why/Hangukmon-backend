import {
  IsString,
  IsUUID,
  IsBoolean,
  IsDate,
  IsNumber,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Expose, Type } from 'class-transformer';
import {
  StudyAbroadChecklistOutputDto,
  CorporateChecklistOutputDto,
} from '../../checklist/dtos/checklist-output.dto';

class SupportStatusOutput {
  @IsNumber()
  @Expose()
  application_completed: number;

  @IsNumber()
  @Expose()
  document_supplication: number;

  @IsNumber()
  @Expose()
  paper_work_passed: number;

  @IsNumber()
  @Expose()
  final_pass: number;

  @IsNumber()
  @Expose()
  failed: number;
}

export class UserProfileOutput {
  @IsUUID()
  @Expose()
  id: string;

  @IsString()
  @Expose()
  full_name: string;

  @IsString()
  @Expose()
  phone: string;

  @IsBoolean()
  @Expose()
  phone_verified: boolean;

  @IsBoolean()
  @Expose()
  email_verified: boolean;

  @IsString()
  @Expose()
  country_code: string;

  @IsString()
  @Expose()
  language_code: string;

  @IsString()
  @Expose()
  profile_image: string;

  @Expose()
  @Type(() => StudyAbroadChecklistOutputDto)
  study_abroad_checklist?: StudyAbroadChecklistOutputDto;

  @Expose()
  @Type(() => CorporateChecklistOutputDto)
  corporate_checklist?: CorporateChecklistOutputDto;

  @IsNumber()
  @Expose()
  resume_completion_rate: number;

  @IsDate()
  @Expose()
  created_at: Date;

  @IsDate()
  @Expose()
  updated_at: Date;
}
