import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserProfile } from './entities/user_profile.entity';
import { UserAuth } from './entities/user_auth.entity';
import { EmailVerification } from './entities/email_verification.entity';
import { PhoneVerification } from './entities/phone_verification.entity';
import { LoginAttempt } from './entities/login_attempt.entity';
import { PasswordReset } from './entities/password_reset.entity';
import { UserService } from './services/user.service';
import { UserRepository } from './repositories/user.repository';
import { UserController } from './controllers/user.controller';
import { SmsModule } from '../sms/sms.module';
import { EmailModule } from '../emailer/emailer.module';
import { SchoolResumeService } from '../resume/services/resume-study-abroad.service';
import { ResumeService } from '../resume/services/resume.service';
import { ApplicationService } from '../application/services/application.service';
import { CorporateNoticeService } from '../corporate/services/corporate_job_notice.service';
import { SchoolNoticeService } from '../school/services/school-notice.service';
import { StudyResume } from '../resume/entities/resume_study_abroad.entity';
import { Resume } from '../resume/entities/resume.entity';
import { ResumeCareer } from '../resume/entities/resume_career.entity';
import { ResumeCertification } from '../resume/entities/resume_certification.entity';
import { ResumeEducation } from '../resume/entities/resume_education.entity';
import { ResumeLanguage } from '../resume/entities/resume_language.entity';
import { JobApplication } from '../application/entities/job-application.entity';
import { JobCareerApp } from '../application/entities/application_resume_career.entity';
import { JobCertificationApp } from '../application/entities/application_resume_certification.entity';
import { JobEducationApp } from '../application/entities/application_resume_education.entity';
import { JobLanguageApp } from '../application/entities/application_resume_language.entity';
import { SchoolApplication } from '../application/entities/school-application.entity';
import { JobNotice } from '../corporate/entities/corporate_job_notice.entity';
import { SchoolNotice } from '../school/entities/school_notice.entity';
import { School } from '../school/entities/school.entity';
import { Corporate } from '../corporate/entities/corporate.entity';
import { SchoolApplicationDocument } from '../application/entities/school-application-document.entity';
import { JobApplicationDocument } from '../application/entities/job-application-document.entity';
import { ScrapNotice } from '../scrap/entities/scrap-notice.entity';
import { ScrapCorporate } from '../scrap/entities/scrap-corporate.entity';
import { RecentlyViewedNotice } from '../scrap/entities/recently-viewed-notice.entity';

import { MediaUploadModule } from '../media/media.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserProfile,
      UserAuth,
      LoginAttempt,
      PasswordReset,
      School,
      Corporate,
      SchoolNotice,
      JobNotice,
      EmailVerification,
      PhoneVerification,
      StudyResume,
      Resume,
      ResumeCareer,
      ResumeCertification,
      ResumeEducation,
      ResumeLanguage,
      SchoolApplication,
      JobApplication,
      JobCareerApp,
      JobCertificationApp,
      JobEducationApp,
      JobLanguageApp,
      SchoolApplicationDocument,
      JobApplicationDocument,
      ScrapNotice,
      ScrapCorporate,
      RecentlyViewedNotice,
    ]),
    SmsModule,
    EmailModule,
    MediaUploadModule,
  ],
  providers: [
    UserService,
    UserRepository,
    SchoolResumeService,
    ResumeService,
    ApplicationService,
    CorporateNoticeService,
    SchoolNoticeService,
  ],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
