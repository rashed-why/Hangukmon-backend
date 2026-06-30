import { Expose } from 'class-transformer';

export class SchoolInfoDto {
  @Expose()
  name: string;

  @Expose()
  phoneNumber: string;
}

export class SchoolMemberOutputDto {
  @Expose()
  id: string;

  @Expose()
  schoolId: string;

  @Expose()
  name: string | null;

  @Expose()
  email: string;

  @Expose()
  schoolName: string;

  @Expose()
  schoolPhone: string;

  @Expose()
  phoneNumber: string | null;

  @Expose()
  countryCode: string | null;

  @Expose()
  membershipStatus: string;

  @Expose()
  schoolNoticeCount: number;

  @Expose()
  jobNoticeCount: number;

  @Expose()
  lastLoginAt: Date;

  @Expose()
  createdAt: Date;
}

export class CorporateMemberOutputDto {
  @Expose()
  id: string;

  @Expose()
  corporateId: string;

  @Expose()
  name: string | null;

  @Expose()
  email: string;

  @Expose()
  phoneNumber: string | null;

  @Expose()
  countryCode: string | null;

  @Expose()
  corporateName: string;

  @Expose()
  corporatePhone: string;

  @Expose()
  membershipStatus: string;

  @Expose()
  jobNoticeCount: number;

  @Expose()
  lastLoginAt: Date;

  @Expose()
  createdAt: Date;
}
