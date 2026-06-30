import { ApiProperty } from '@nestjs/swagger';
import { UserOutput } from '../../user/dtos/user-output.dto';
import { StudentType } from '../enums/resume.enums';
import { Expose } from 'class-transformer';

export class SchoolResumeOutputDto {
  @ApiProperty({ example: 'a3b123f4-9f76-4d3f-8c7c-2b9eaadf73c4' })
  @Expose()
  id: string;

  @ApiProperty({ type: () => UserOutput })
  @Expose()
  user: UserOutput;

  @ApiProperty()
  @Expose()
  gender: string;

  @ApiProperty({ example: 'student@example.com' })
  @Expose()
  email: string;

  @ApiProperty({ example: 2005 })
  @Expose()
  yearOfBirth: number;

  @ApiProperty({ enum: StudentType })
  @Expose()
  studentType: StudentType;

  @ApiProperty({ type: [String] })
  @Expose()
  proofOfUniversityAttendance: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  universityTranscript: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  certOfForeignNationalityFather: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  applicationForAdmission: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  selfIntroduction: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  academicConsentForm: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  highSchoolGraduationCert: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  highSchoolTranscript: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  certOfForeignNationalityMother: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  certOfForeignNationalityApplicant: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  certOfFamilyRelationship: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  copyOfAlienRegCard: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  topikOrEnglishTranscript: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  bankStatement: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  koreanLangCourseCertAtDomesticUni: string[];

  @ApiProperty({ type: [String] })
  @Expose()
  etc: string[];

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
