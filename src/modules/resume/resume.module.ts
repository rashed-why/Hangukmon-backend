import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResumeService } from './services/resume.service';
import { Resume } from './entities/resume.entity';
import { StudyResume } from './entities/resume_study_abroad.entity';
import { ResumeCareer } from './entities/resume_career.entity';
import { ResumeCertification } from './entities/resume_certification.entity';
import { ResumeEducation } from './entities/resume_education.entity';
import { ResumeLanguage } from './entities/resume_language.entity';
import { UserModule } from '../user/user.module';
import { ResumeController } from './controllers/resume.controller';
import { SchoolResumeService } from './services/resume-study-abroad.service';
import { SchoolResumeController } from './controllers/resume-study-abroad.controller';
import { User } from '../user/entities/user.entity';
import { MediaUploadModule } from '../media/media.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Resume,
      ResumeCareer,
      ResumeCertification,
      ResumeEducation,
      ResumeLanguage,
      StudyResume,
    ]),
    UserModule,
    MediaUploadModule,
  ],
  providers: [ResumeService, SchoolResumeService],
  controllers: [ResumeController, SchoolResumeController],
  exports: [ResumeService, SchoolResumeService],
})
export class ResumeModule {}
