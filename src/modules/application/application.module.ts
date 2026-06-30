import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplicationService } from './services/application.service';
import { ApplicationDocumentService } from './services/application-document.service';
import { SchoolApplication } from './entities/school-application.entity';
import { UserModule } from '../user/user.module';
import { SchoolModule } from '../school/school.module';
import { SchoolApplicationController } from './controllers/school-application.controller';
import { User } from '../user/entities/user.entity';
import { School } from '../school/entities/school.entity';
import { SchoolNotice } from '../school/entities/school_notice.entity';
import { SchoolApplicationDocument } from './entities/school-application-document.entity';
import { JobApplicationDocument } from './entities/job-application-document.entity';
import { MediaUploadModule } from '../media/media.module';
import { Corporate } from '../corporate/entities/corporate.entity';
import { JobNotice } from '../corporate/entities/corporate_job_notice.entity';
import { JobApplication } from './entities/job-application.entity';
import { JobCareerApp } from './entities/application_resume_career.entity';
import { JobCertificationApp } from './entities/application_resume_certification.entity';
import { JobEducationApp } from './entities/application_resume_education.entity';
import { JobLanguageApp } from './entities/application_resume_language.entity';
import { JobApplicationController } from './controllers/job-application.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      School,
      Corporate,
      SchoolNotice,
      JobNotice,
      SchoolApplication,
      JobApplication,
      JobCareerApp,
      JobCertificationApp,
      JobEducationApp,
      JobLanguageApp,
      SchoolApplicationDocument,
      JobApplicationDocument,
    ]),
    UserModule,
    SchoolModule,
    MediaUploadModule,
  ],
  providers: [ApplicationService, ApplicationDocumentService],
  controllers: [SchoolApplicationController, JobApplicationController],
  exports: [ApplicationService, ApplicationDocumentService],
})
export class ApplicationModule {}
