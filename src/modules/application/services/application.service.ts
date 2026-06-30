import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { SchoolNotice } from '../../school/entities/school_notice.entity';
import { SchoolApplicationOutputDto } from '../dtos/school-application-output.dto';
import { JobApplicationOutputDto } from '../dtos/job-application-output.dto';
import { SchoolApplicationInputDto } from '../dtos/school-application-input.dto';
import { JobApplicationInputDto } from '../dtos/job-application-input.dto';
import {
  jobApplicationMgtOutputDto,
  schoolApplicationMgtOutputDto,
} from '../../user/dtos/applications-mgt.dto';
import { plainToInstance } from 'class-transformer';
import { I18nService } from 'nestjs-i18n';
import { School } from '../../school/entities/school.entity';
import { User } from '../../user/entities/user.entity';
import {
  SchoolApplicationStatus,
  JobApplicationStatus,
  StudentType,
} from '../enums/application.enum';
import { JobNoticeTypeEnum } from '../../corporate/enums/corporate.enums';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';
import { Corporate } from '../../corporate/entities/corporate.entity';
import { JobApplication } from '../entities/job-application.entity';
import { SchoolApplication } from '../entities/school-application.entity';
import { JobEducationApp } from '../entities/application_resume_education.entity';
import { JobCareerApp } from '../entities/application_resume_career.entity';
import { JobCertificationApp } from '../entities/application_resume_certification.entity';
import { JobLanguageApp } from '../entities/application_resume_language.entity';
import { JobApplicationDocument } from '../entities/job-application-document.entity';
import { SchoolApplicationDocument } from '../entities/school-application-document.entity';
import { MediaUploadService } from '../../media/services/media.services';

@Injectable()
export class ApplicationService {
  constructor(
    @InjectRepository(SchoolApplication)
    private readonly applicationRepo: Repository<SchoolApplication>,

    @InjectRepository(JobApplication)
    private readonly jobApplicationRepo: Repository<JobApplication>,

    @InjectRepository(SchoolNotice)
    private readonly noticeRepo: Repository<SchoolNotice>,

    @InjectRepository(JobNotice)
    private readonly jobNoticeRepo: Repository<JobNotice>,

    @InjectRepository(School)
    private readonly schoolRepo: Repository<School>,

    @InjectRepository(Corporate)
    private readonly corporateRepo: Repository<Corporate>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(JobEducationApp)
    private resumeEduRepo: Repository<JobEducationApp>,
    @InjectRepository(JobCareerApp)
    private resumeCareerRepo: Repository<JobCareerApp>,
    @InjectRepository(JobCertificationApp)
    private resumeCertRepo: Repository<JobCertificationApp>,
    @InjectRepository(JobLanguageApp)
    private resumeLangRepo: Repository<JobLanguageApp>,

    @InjectRepository(SchoolApplicationDocument)
    private readonly schoolDocRepo: Repository<SchoolApplicationDocument>,
    @InjectRepository(JobApplicationDocument)
    private readonly jobDocRepo: Repository<JobApplicationDocument>,

    private readonly i18n: I18nService,
    private readonly dataSource: DataSource,
    private readonly mediaUploadService: MediaUploadService,
  ) {}

  // ─── Fetch All Applications ──────────────────────────────────────
  async findAll(userId: string): Promise<SchoolApplicationOutputDto[]> {
    const applications = await this.applicationRepo.find({
      where: { user: { id: userId } },
      relations: [
        'schoolNotice',
        'schoolNotice.school',
        'schoolNotice.school.images',
        'user',
        'user.profile',
        'documents',
      ],
    });

    return plainToInstance(SchoolApplicationOutputDto, applications, {
      excludeExtraneousValues: true,
    });
  }

  async findAllJob(userId: string): Promise<JobApplicationOutputDto[]> {
    const applications = await this.jobApplicationRepo.find({
      where: { user: { id: userId } },
      relations: [
        'jobNotice',
        'jobNotice.corporate',
        'user',
        'user.profile',
        'documents',
        'educations',
        'careers',
        'certifications',
        'languages',
      ],
    });

    return plainToInstance(JobApplicationOutputDto, applications, {
      excludeExtraneousValues: true,
    });
  }

  async findAllApplicationsBySchoolAndUser(
    schoolId: string,
    userId: string,
  ): Promise<SchoolApplicationOutputDto[]> {
    const school_applications = await this.applicationRepo
      .createQueryBuilder('application')
      .innerJoinAndSelect('application.schoolNotice', 'schoolNotice')
      .innerJoinAndSelect('schoolNotice.school', 'school')
      .innerJoinAndSelect('application.user', 'user')
      .leftJoinAndSelect('user.profile', 'profile')
      .leftJoinAndSelect('application.documents', 'documents')
      .andWhere('school.id = :schoolId', { schoolId })
      .andWhere('user.id = :userId', { userId })
      .getMany();

    const job_applications = await this.jobApplicationRepo
      .createQueryBuilder('application')
      .innerJoinAndSelect('application.jobNotice', 'jobNotice')
      .innerJoinAndSelect('jobNotice.school', 'school')
      .innerJoinAndSelect('application.user', 'user')
      .leftJoinAndSelect('user.profile', 'profile')
      .leftJoinAndSelect('application.documents', 'documents')
      .leftJoinAndSelect('application.educations', 'educations')
      .leftJoinAndSelect('application.careers', 'careers')
      .leftJoinAndSelect('application.certifications', 'certifications')
      .leftJoinAndSelect('application.languages', 'languages')
      .where('jobNotice.type = :type', { type: JobNoticeTypeEnum.SCHOOL })
      .andWhere('user.id = :userId', { userId })
      .andWhere('school.id = :schoolId', { schoolId })
      .getMany();

    const merged_applications = [...school_applications, ...job_applications];

    return plainToInstance(SchoolApplicationOutputDto, merged_applications, {
      excludeExtraneousValues: true,
    });
  }

  async findAllApplicationsByCorporateAndUser(
    corporateId: string,
    userId: string,
  ): Promise<JobApplicationOutputDto[]> {
    try {
      const applications = await this.jobApplicationRepo
        .createQueryBuilder('application')
        .innerJoinAndSelect('application.jobNotice', 'jobNotice')
        .innerJoinAndSelect('application.user', 'user')
        .leftJoinAndSelect('user.profile', 'profile')
        .leftJoinAndSelect('application.documents', 'documents')
        .leftJoinAndSelect('application.educations', 'educations')
        .leftJoinAndSelect('application.careers', 'careers')
        .leftJoinAndSelect('application.certifications', 'certifications')
        .leftJoinAndSelect('application.languages', 'languages')

        // ✅ Join corporate + school directly from jobNotice
        .leftJoinAndSelect('jobNotice.corporate', 'corporate')
        .leftJoinAndSelect('jobNotice.school', 'school')

        // ✅ Filter either by corporateId or schoolId
        .andWhere(
          '(jobNotice.corporateId = :corporateId OR jobNotice.schoolId = :corporateId)',
          { corporateId },
        )
        .andWhere(
          '(jobNotice.corporateId = :corporateId OR jobNotice.schoolId = :corporateId)',
          { corporateId },
        )
        .andWhere('user.id = :userId', { userId })
        .getMany();

      return plainToInstance(JobApplicationOutputDto, applications, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('findApplicationsByCorporateAndUser error:', error);
      throw error;
    }
  }

  async findAllStudyBySchool(
    schoolId: string,
  ): Promise<SchoolApplicationOutputDto[]> {
    try {
      const applications = await this.applicationRepo
        .createQueryBuilder('application')
        .innerJoinAndSelect('application.schoolNotice', 'schoolNotice')
        .innerJoinAndSelect('schoolNotice.school', 'school')
        .innerJoinAndSelect('application.user', 'user')
        .leftJoinAndSelect('user.profile', 'profile')
        .leftJoinAndSelect('application.documents', 'documents')
        .andWhere('school.id = :schoolId', { schoolId })
        .getMany();

      return plainToInstance(SchoolApplicationOutputDto, applications, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('fetchNoticeSchoolApplications error:', error);
      throw error;
    }
  }

  async findAllJobBySchool(
    schoolId: string,
  ): Promise<JobApplicationOutputDto[]> {
    try {
      const applications = await this.jobApplicationRepo
        .createQueryBuilder('application')
        .innerJoinAndSelect('application.jobNotice', 'jobNotice')
        .innerJoinAndSelect('jobNotice.school', 'school')
        .innerJoinAndSelect('application.user', 'user')
        .leftJoinAndSelect('user.profile', 'profile')
        .leftJoinAndSelect('application.documents', 'documents')
        .leftJoinAndSelect('application.educations', 'educations')
        .leftJoinAndSelect('application.careers', 'careers')
        .leftJoinAndSelect('application.certifications', 'certifications')
        .leftJoinAndSelect('application.languages', 'languages')
        .where('jobNotice.type = :type', { type: JobNoticeTypeEnum.SCHOOL })
        .andWhere('school.id = :schoolId', { schoolId })
        .getMany();

      return plainToInstance(JobApplicationOutputDto, applications, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('fetchNoticeJobApplications error:', error);
      throw error;
    }
  }

  async findAllJobByCorporate(
    corporateId: string,
  ): Promise<JobApplicationOutputDto[]> {
    const applications = await this.jobApplicationRepo
      .createQueryBuilder('application')
      .innerJoinAndSelect('application.jobNotice', 'jobNotice')
      .innerJoinAndSelect('jobNotice.corporate', 'corporate')
      .innerJoinAndSelect('application.user', 'user')
      .leftJoinAndSelect('user.profile', 'profile')
      .leftJoinAndSelect('application.documents', 'documents')
      .leftJoinAndSelect('application.educations', 'educations')
      .leftJoinAndSelect('application.careers', 'careers')
      .leftJoinAndSelect('application.certifications', 'certifications')
      .leftJoinAndSelect('application.languages', 'languages')
      .where('jobNotice.type = :type', { type: JobNoticeTypeEnum.CORPORATE })
      .andWhere('corporate.id = :corporateId', { corporateId })
      .getMany();

    return plainToInstance(JobApplicationOutputDto, applications, {
      excludeExtraneousValues: true,
    });
  }

  async findOne(Id: string): Promise<SchoolApplicationOutputDto[]> {
    const applications = await this.applicationRepo.find({
      where: { id: Id },
      relations: [
        'schoolNotice',
        'schoolNotice.school',
        'schoolNotice.school.images',
        'user',
        'user.profile',
        'documents',
      ],
    });

    return plainToInstance(SchoolApplicationOutputDto, applications, {
      excludeExtraneousValues: true,
    });
  }

  async findOneJob(Id: string): Promise<JobApplicationOutputDto[]> {
    const applications = await this.jobApplicationRepo.find({
      where: { id: Id },
      relations: [
        'jobNotice',
        'jobNotice.corporate',
        'user',
        'user.profile',
        'documents',
        'educations',
        'careers',
        'certifications',
        'languages',
      ],
    });

    return plainToInstance(JobApplicationOutputDto, applications, {
      excludeExtraneousValues: true,
    });
  }

  async findJobApplicationsByUser(
    userId: string,
  ): Promise<JobApplicationOutputDto[]> {
    return this.findAllJob(userId);
  }

  async findStudyApplicationsByUser(
    userId: string,
  ): Promise<SchoolApplicationOutputDto[]> {
    return this.findAll(userId);
  }

  async fetchNoticeJobApplications(
    noticeId: string,
    page = 1,
    limit = 10,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
  ): Promise<[jobApplicationMgtOutputDto[], number]> {
    try {
      const qb = this.jobApplicationRepo
        .createQueryBuilder('job_applications')
        .leftJoinAndSelect('job_applications.jobNotice', 'jobNotice')
        .leftJoinAndSelect('jobNotice.corporate', 'corporate')
        .leftJoinAndSelect('job_applications.user', 'user')
        .leftJoinAndSelect('user.profile', 'profile')
        .addSelect(['jobNotice.id', 'corporate.id'])
        .where('job_applications.notice_id = :noticeId', { noticeId })
        .orderBy(`job_applications.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      const [data, total] = await qb.getManyAndCount();

      const mapped: jobApplicationMgtOutputDto[] = data.map((app) => ({
        userId: app.user?.id,
        applicationId: app.id,
        noticeId: app.jobNotice?.id,
        corporateId: app.jobNotice?.corporate?.id ?? null,
        schoolId: app.jobNotice?.school?.id ?? null,
        name: app.user?.profile?.full_name ?? null,
        email: app.email,
        phoneNumber: app.user?.profile?.phone ?? null,
        countryCode: app.user?.profile?.country_code ?? null,
        applicationStatus: app.status,
        applicationDate: app.createdAt.toISOString(),
      }));

      return [mapped, total];
    } catch (error) {
      console.log('fetchNoticeJobApplications error:', error);
      throw error;
    }
  }

  async fetchNoticeSchoolApplications(
    noticeId: string,
    page = 1,
    limit = 10,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
  ): Promise<[schoolApplicationMgtOutputDto[], number]> {
    try {
      const qb = this.applicationRepo
        .createQueryBuilder('school_applications')
        .leftJoinAndSelect('school_applications.user', 'user')
        .leftJoinAndSelect('user.profile', 'profile')
        .leftJoinAndSelect('school_applications.schoolNotice', 'schoolNotice')
        .leftJoinAndSelect('schoolNotice.school', 'school')
        .addSelect(['schoolNotice.id', 'school.id'])
        .where('school_applications.notice_id = :noticeId', { noticeId })
        .orderBy(`school_applications.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      const [data, total] = await qb.getManyAndCount();

      const mapped: schoolApplicationMgtOutputDto[] = data.map((app) => ({
        userId: app.user?.id,
        applicationId: app.id,
        noticeId: app.schoolNotice?.id,
        schoolId: app.schoolNotice?.school?.id ?? null,
        name: app.user?.profile?.full_name ?? null,
        email: app.email,
        studentType: app.studentType,
        phoneNumber: app.user?.profile?.phone ?? null,
        countryCode: app.user?.profile?.country_code ?? null,
        applicationStatus: app.status,
        applicationDate: app.createdAt.toISOString(),
      }));

      return [mapped, total];
    } catch (error) {
      console.log('fetchNoticeJobApplications error:', error);
      throw error;
    }
  }

  async countSchoolApplicationsByStatus(
    userId: string,
  ): Promise<Record<SchoolApplicationStatus, number>> {
    const qb = this.applicationRepo
      .createQueryBuilder('school_applications')
      .select('school_applications.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('school_applications.user_id = :userId', { userId })
      .groupBy('school_applications.status');

    const results = await qb.getRawMany();

    // Initialize all status counts with 0
    const counts: Record<SchoolApplicationStatus, number> = {
      [SchoolApplicationStatus.APPLICATION_COMPLETED]: 0,
      [SchoolApplicationStatus.DOCUMENT_SUPPLEMENTATION]: 0,
      [SchoolApplicationStatus.PAPER_WORK_PASSED]: 0,
      [SchoolApplicationStatus.FINAL_PASS]: 0,
      [SchoolApplicationStatus.FAILED]: 0,
    };

    // Fill with actual counts
    results.forEach((result) => {
      counts[result.status] = parseInt(result.count, 10);
    });

    return counts;
  }

  async countJobApplicationsByStatus(
    userId: string,
  ): Promise<Record<JobApplicationStatus, number>> {
    const qb = this.jobApplicationRepo
      .createQueryBuilder('job_applications')
      .select('job_applications.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('job_applications.user_id = :userId', { userId })
      .groupBy('job_applications.status');

    const results = await qb.getRawMany();

    // Initialize all status counts with 0
    const counts: Record<JobApplicationStatus, number> = {
      [JobApplicationStatus.APPLICATION_COMPLETED]: 0,
      [JobApplicationStatus.DOCUMENT_SUPPLEMENTATION]: 0,
      [JobApplicationStatus.PAPER_WORK_PASSED]: 0,
      [JobApplicationStatus.FINAL_PASS]: 0,
      [JobApplicationStatus.FAILED]: 0,
    };

    // Fill with actual counts
    results.forEach((result) => {
      counts[result.status] = parseInt(result.count, 10);
    });

    return counts;
  }

  async countSchoolApplicationsByNoticeId(
    noticeId: string,
  ): Promise<Record<SchoolApplicationStatus, number>> {
    const qb = this.applicationRepo
      .createQueryBuilder('school_applications')
      .select('school_applications.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('school_applications.notice_id = :noticeId', { noticeId })
      .groupBy('school_applications.status');

    const results = await qb.getRawMany();

    // Initialize all status counts with 0
    const counts: Record<SchoolApplicationStatus, number> = {
      [SchoolApplicationStatus.APPLICATION_COMPLETED]: 0,
      [SchoolApplicationStatus.DOCUMENT_SUPPLEMENTATION]: 0,
      [SchoolApplicationStatus.PAPER_WORK_PASSED]: 0,
      [SchoolApplicationStatus.FINAL_PASS]: 0,
      [SchoolApplicationStatus.FAILED]: 0,
    };

    // Fill with actual counts
    results.forEach((result) => {
      counts[result.status] = parseInt(result.count, 10);
    });

    return counts;
  }

  async countJobApplicationsByNoticeId(
    noticeId: string,
  ): Promise<Record<JobApplicationStatus, number>> {
    const qb = this.jobApplicationRepo
      .createQueryBuilder('job_applications')
      .select('job_applications.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('job_applications.notice_id = :noticeId', { noticeId })
      .groupBy('job_applications.status');

    const results = await qb.getRawMany();

    // Initialize all status counts with 0
    const counts: Record<JobApplicationStatus, number> = {
      [JobApplicationStatus.APPLICATION_COMPLETED]: 0,
      [JobApplicationStatus.DOCUMENT_SUPPLEMENTATION]: 0,
      [JobApplicationStatus.PAPER_WORK_PASSED]: 0,
      [JobApplicationStatus.FINAL_PASS]: 0,
      [JobApplicationStatus.FAILED]: 0,
    };

    // Fill with actual counts
    results.forEach((result) => {
      counts[result.status] = parseInt(result.count, 10);
    });

    return counts;
  }

  // ─── Apply to a School ────────────────────────────────────────────
  async apply(
    userId: string,
    noticeId: string,
    dto: SchoolApplicationInputDto,
  ): Promise<SchoolApplicationOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await this.userRepo.findOne({ where: { id: userId } });
      const entityUser = await this.i18n.t('args.entity.user');
      if (!user)
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityUser } }));

      const notice = await this.noticeRepo.findOne({ where: { id: noticeId } });
      const entityNotice = await this.i18n.t('args.entity.notice');
      if (!notice)
        throw new NotFoundException(
          await this.i18n.t('common.NOT_FOUND', { args: { entity: entityNotice } }),
        );

      const existing = await this.applicationRepo.findOne({
        where: { user: { id: userId }, schoolNotice: { id: noticeId } },
      });

      if (existing) {
        throw new ConflictException(
          await this.i18n.t('school.messages.alreadyApplied'),
        );
      }

      const application = queryRunner.manager.create(SchoolApplication, {
        studentType: dto.studentType as StudentType,
        yearOfBirth: dto.yearOfBirth,
        email: dto.email,
        user,
        schoolNotice: notice,
        status: SchoolApplicationStatus.APPLICATION_COMPLETED,
      });

      const savedApplication = await queryRunner.manager.save(application);

      // ─── Save Default Documents ───────────────────────────────────────
      const {
        proofOfUniversityAttendance,
        universityTranscript,
        certOfForeignNationalityFather,
        applicationForAdmission,
        selfIntroduction,
        academicConsentForm,
        highSchoolGraduationCert,
        highSchoolTranscript,
        certOfForeignNationalityMother,
        certOfForeignNationalityApplicant,
        certOfFamilyRelationship,
        copyOfAlienRegCard,
        topikOrEnglishTranscript,
        bankStatement,
        koreanLangCourseCertAtDomesticUni,
        etc,
        additionalDocuments
      } = dto;

      const defaultFields = {
        proofOfUniversityAttendance,
        universityTranscript,
        certOfForeignNationalityFather,
        applicationForAdmission,
        selfIntroduction,
        academicConsentForm,
        highSchoolGraduationCert,
        highSchoolTranscript,
        certOfForeignNationalityMother,
        certOfForeignNationalityApplicant,
        certOfFamilyRelationship,
        copyOfAlienRegCard,
        topikOrEnglishTranscript,
        bankStatement,
        koreanLangCourseCertAtDomesticUni,
        etc,
      };

      // ─── Handle Additional Dynamic Documents ───────────────────────────
      type RequiredDocument = {
        name: string;
        description: string;
      };

      // Then in your method:
      let requiredDocs: RequiredDocument[] = [];

      if ((dto.studentType as StudentType) === StudentType.NEW) {
        requiredDocs = notice.additionalDocuments?.newStudents || [];
      } else if ((dto.studentType as StudentType) === StudentType.TRANSFER) {
        requiredDocs = notice.additionalDocuments?.transferStudents || [];
      }

      const additionalDocsFromDto: Record<string, string[]> = {};
      requiredDocs?.forEach((doc) => {
        const key = doc.name;
        additionalDocuments?.forEach((ad) => {
          if (ad.name === key) {
            additionalDocsFromDto[key] = ad.links || [];
          }
        });
      });

      const savedDocuments: SchoolApplicationDocument[] = [];

      // Save default documents
      for (const [dtoKey, urls] of Object.entries(defaultFields)) {
        if (urls && urls.length > 0) {
          const docEntity = queryRunner.manager.create(
            SchoolApplicationDocument,
            {
              documentType: dtoKey,
              fileUrls: urls,
              schoolApplication: savedApplication,
            },
          );
          const savedDoc = await queryRunner.manager.save(
            SchoolApplicationDocument,
            docEntity,
          );
          savedDocuments.push(savedDoc);
        }
      }

      // Save additional dynamic documents
      for (const [dtoKey, urls] of Object.entries(additionalDocsFromDto)) {
        if (urls && urls.length > 0) {
          const docEntity = queryRunner.manager.create(
            SchoolApplicationDocument,
            {
              documentType: dtoKey,
              fileUrls: urls,
              schoolApplication: savedApplication,
            },
          );
          const savedDoc = await queryRunner.manager.save(
            SchoolApplicationDocument,
            docEntity,
          );
          savedDocuments.push(savedDoc);
        }
      }

      await queryRunner.commitTransaction();
      const result = await this.getSchoolById(application.id);
      return plainToInstance(SchoolApplicationOutputDto, result, {
        excludeExtraneousValues: true,
      });
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  // ─── Apply to a Job ────────────────────────────────────────────
  async applyJob(
    userId: string,
    noticeId: string,
    dto: JobApplicationInputDto,
  ): Promise<JobApplicationOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await this.userRepo.findOne({ where: { id: userId } });
      if (!user)
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: 'User' } }));

      const notice = await this.jobNoticeRepo.findOne({
        where: { id: noticeId },
      });
      if (!notice)
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: 'Job Notice' } }));

      const existing = await this.jobApplicationRepo.findOne({
        where: { user: { id: userId }, jobNotice: { id: noticeId } },
      });

      if (existing) {
        throw new ConflictException(
          await this.i18n.t('job.messages.alreadyApplied'),
        );
      }

      const application = queryRunner.manager.create(JobApplication, {
        gender: dto.gender,
        yearOfBirth: dto.yearOfBirth,
        email: dto.email,
        primaryOccupation: dto.primaryOccupation,
        secondaryOccupation: dto.secondaryOccupation,
        jobsAndSkills: dto.jobsAndSkills,
        desiredSalary: dto.desiredSalary,
        user,
        jobNotice: notice,
        status: JobApplicationStatus.APPLICATION_COMPLETED,
      });

      const savedApplication = await queryRunner.manager.save(application);

      // ─── Save Default Documents ───────────────────────────────────────
      const {
        personalResume,
        selfIntroduction,
        portfolio,
        topikOrEnglishTranscript,
        relatedQualifications,
        koreanLangCourseCertAtDomesticUni,
        etc,
        additionalDocuments
      } = dto;

      const defaultFields = {
        personalResume,
        selfIntroduction,
        portfolio,
        topikOrEnglishTranscript,
        relatedQualifications,
        koreanLangCourseCertAtDomesticUni,
        etc,
      };

      // ─── Handle Additional Dynamic Documents ───────────────────────────
      type RequiredDocument = {
        name: string;
        description: string;
      };

      // Then in your method:
      let requiredDocs: RequiredDocument[] = [];
      requiredDocs = notice.additionalDocuments || [];

      const additionalDocsFromDto: Record<string, string[]> = {};
      requiredDocs?.forEach((doc) => {
        const key = doc.name;
        additionalDocuments?.forEach((ad) => {
          if (ad.name === key) {
            additionalDocsFromDto[key] = ad.links || [];
          }
        });
      });

      const savedDocuments: JobApplicationDocument[] = [];

      // Save default documents
      for (const [dtoKey, urls] of Object.entries(defaultFields)) {
        if (urls && urls.length > 0) {
          const docEntity = queryRunner.manager.create(JobApplicationDocument, {
            documentType: dtoKey,
            fileUrls: urls,
            jobApplication: savedApplication,
          });
          const savedDoc = await queryRunner.manager.save(
            JobApplicationDocument,
            docEntity,
          );
          savedDocuments.push(savedDoc);
        }
      }

      // Save additional dynamic documents
      for (const [dtoKey, urls] of Object.entries(additionalDocsFromDto)) {
        if (urls && urls.length > 0) {
          const docEntity = queryRunner.manager.create(JobApplicationDocument, {
            documentType: dtoKey,
            fileUrls: urls,
            jobApplication: savedApplication,
          });
          const savedDoc = await queryRunner.manager.save(
            JobApplicationDocument,
            docEntity,
          );
          savedDocuments.push(savedDoc);
        }
      }

      // Create and save related entities
      if (dto.educations?.length) {
        const educations = dto.educations.map((e) => {
          const entity = this.resumeEduRepo.create(e);
          entity.application = savedApplication;
          return entity;
        });
        await queryRunner.manager.save(educations);
      }

      if (dto.careers?.length) {
        const careers = dto.careers.map((c) => {
          const entity = this.resumeCareerRepo.create({
            ...c,
          });
          entity.application = savedApplication;
          return entity;
        });
        await queryRunner.manager.save(careers);
      }

      if (dto.certifications?.length) {
        const certifications = dto.certifications.map((c) => {
          const entity = this.resumeCertRepo.create(c);
          entity.application = savedApplication;
          return entity;
        });
        await queryRunner.manager.save(certifications);
      }

      if (dto.languages?.length) {
        const languages = dto.languages.map((l) => {
          const entity = this.resumeLangRepo.create(l);
          entity.application = savedApplication;
          return entity;
        });
        await queryRunner.manager.save(languages);
      }

      await queryRunner.commitTransaction();
      const result = await this.getJobById(application.id);
      return plainToInstance(JobApplicationOutputDto, result, {
        excludeExtraneousValues: true,
      });
    } catch (err) {
      console.log('error: ', err);
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  // ─── Unapply from a School ───────────────────────────────────────
  async unapply(userId: string, noticeId: string): Promise<void> {
    const application = await this.applicationRepo.findOne({
      where: { user: { id: userId }, schoolNotice: { id: noticeId } },
    });

    if (!application) {
      throw new NotFoundException(
        await this.i18n.t('school.messages.applicationNotFound'),
      );
    }

    await this.applicationRepo.remove(application);
  }

  // ─── Unapply from a Job ───────────────────────────────────────
  async unapplyJob(userId: string, noticeId: string): Promise<void> {
    const application = await this.jobApplicationRepo.findOne({
      where: { user: { id: userId }, jobNotice: { id: noticeId } },
    });

    if (!application) {
      throw new NotFoundException(
        await this.i18n.t('job.messages.applicationNotFound'),
      );
    }

    await this.jobApplicationRepo.remove(application);
  }

  private async uploadFilesToS3(
    files: File[] = [],
    label: 'document' | 'image',
    type: string,
  ): Promise<string[]> {
    if (!Array.isArray(files) || files.length === 0) return [];

    const uploadedUrls = await Promise.all(
      files.map((file) =>
        this.mediaUploadService.uploadToS3(file, `${type}-application`, label),
      ),
    );

    return uploadedUrls;
  }

  async updateSchoolApplicationStatus(
    applicationId: string,
    status: SchoolApplicationStatus,
    note?: string,
  ): Promise<SchoolApplicationOutputDto> {
    const application = await this.applicationRepo.findOne({
      where: { id: applicationId },
    });

    if (!application) {
      throw new NotFoundException(
        await this.i18n.t('school.messages.applicationNotFound'),
      );
    }

    application.status = status;
    application.note = note;
    const updated = await this.applicationRepo.save(application);

    return plainToInstance(SchoolApplicationOutputDto, updated, {
      excludeExtraneousValues: true,
    });
  }

  async updateJobApplicationStatus(
    applicationId: string,
    status: JobApplicationStatus,
    note?: string,
  ): Promise<JobApplicationOutputDto> {
    const application = await this.jobApplicationRepo.findOne({
      where: { id: applicationId },
    });

    if (!application) {
      throw new NotFoundException(
        await this.i18n.t('job.messages.applicationNotFound'),
      );
    }

    application.status = status;
    application.note = note;
    const updated = await this.jobApplicationRepo.save(application);

    return plainToInstance(JobApplicationOutputDto, updated, {
      excludeExtraneousValues: true,
    });
  }

  async getJobById(id: string): Promise<JobApplicationOutputDto> {
    const jobApp = await this.jobApplicationRepo.findOne({
      where: { id },
      relations: [
        'educations',
        'careers',
        'certifications',
        'languages',
        'documents',
      ],
    });
    if (!jobApp) throw new NotFoundException('Job not found');
    return plainToInstance(JobApplicationOutputDto, jobApp);
  }

  async getSchoolById(id: string): Promise<SchoolApplicationOutputDto> {
    const schoolApp = await this.applicationRepo.findOne({
      where: { id },
      relations: ['documents'],
    });
    if (!schoolApp) throw new NotFoundException('School not found');
    return plainToInstance(SchoolApplicationOutputDto, schoolApp);
  }
}
