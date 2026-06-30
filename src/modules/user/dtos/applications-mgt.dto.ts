import { Expose } from 'class-transformer';

export class jobApplicationMgtOutputDto {
  @Expose()
  userId: string;

  @Expose()
  applicationId: string;

  @Expose()
  noticeId: string;

  @Expose()
  corporateId?: string;

  @Expose()
  schoolId?: string | null;

  @Expose()
  name: string | null;

  @Expose()
  email: string;

  @Expose()
  phoneNumber: string | null;

  @Expose()
  countryCode: string;

  @Expose()
  applicationStatus: string;

  @Expose()
  applicationDate: string;
}

export class schoolApplicationMgtOutputDto {
  @Expose()
  userId: string;

  @Expose()
  applicationId: string;

  @Expose()
  noticeId: string;

  @Expose()
  schoolId?: string;

  @Expose()
  name: string | null;

  @Expose()
  email: string;

  @Expose()
  phoneNumber: string | null;

  @Expose()
  studentType: string;

  @Expose()
  countryCode: string;

  @Expose()
  applicationStatus: string;

  @Expose()
  applicationDate: string;
}
