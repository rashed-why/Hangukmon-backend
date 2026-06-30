import { ApiProperty } from '@nestjs/swagger';
import { ResumeEducationOutputDto } from './resume-education.dto';
import { ResumeCareerOutputDto } from './resume-career.dto';
import { ResumeCertificationOutputDto } from './resume-certification.dto';
import { ResumeLanguageOutputDto } from './resume-language.dto';
import { Expose, Transform } from 'class-transformer';
import { SalaryType } from '../enums/resume.enums';

export class ResumeOutputDto {
  @ApiProperty()
  @Expose()
  id: string;

  @Expose()
  @Transform(({ obj }) => obj.user?.profile?.full_name)
  userName?: string;

  @Expose()
  @Transform(({ obj }) => obj.user?.profile?.phone)
  userPhone?: string;

  @Expose()
  @Transform(({ obj }) => obj.user?.profile?.country_code)
  userCountryCode?: string;

  @ApiProperty()
  @Expose()
  title: string;

  @ApiProperty()
  @Expose()
  gender: string;

  @ApiProperty()
  @Expose()
  yearOfBirth: number;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty()
  @Expose()
  primaryOccupation: string;

  @ApiProperty({ required: false })
  @Expose()
  secondaryOccupation?: string;

  @ApiProperty()
  @Expose()
  jobsAndSkills: string;

  @ApiProperty()
  @Expose()
  desiredSalary: number;

  @ApiProperty({ enum: SalaryType })
  @Expose()
  salaryType: SalaryType;

  @ApiProperty()
  @Expose()
  jobSeekerStatus: boolean;

  @ApiProperty()
  @Expose()
  resumeCompletion: number;

  @ApiProperty()
  @Expose()
  personalResume: string[];

  @ApiProperty()
  @Expose()
  selfIntroduction: string[];

  @ApiProperty()
  @Expose()
  portfolio: string[];

  @ApiProperty()
  @Expose()
  topikOrEnglishTranscript: string[];

  @ApiProperty()
  @Expose()
  relatedQualifications: string[];

  @ApiProperty()
  @Expose()
  koreanLangCourseCertAtDomesticUni: string[];

  @ApiProperty({ type: () => [ResumeEducationOutputDto], required: false })
  @Expose()
  educations?: ResumeEducationOutputDto[];

  @ApiProperty({ type: () => [ResumeCareerOutputDto], required: false })
  @Expose()
  careers?: ResumeCareerOutputDto[];

  @ApiProperty({ type: () => [ResumeCertificationOutputDto], required: false })
  @Expose()
  certifications?: ResumeCertificationOutputDto[];

  @ApiProperty({ type: () => [ResumeLanguageOutputDto], required: false })
  @Expose()
  languages?: ResumeLanguageOutputDto[];

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
