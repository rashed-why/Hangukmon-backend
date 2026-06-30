import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, QueryRunner } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { I18nService } from 'nestjs-i18n';
import { User } from '../../user/entities/user.entity';
import { Resume } from '../entities/resume.entity';
import { ResumeEducation } from '../entities/resume_education.entity';
import { ResumeCareer } from '../entities/resume_career.entity';
import { ResumeCertification } from '../entities/resume_certification.entity';
import { ResumeLanguage } from '../entities/resume_language.entity';
import { ResumeInputDto } from '../dtos/resume-input.dto';
import { ResumeUpdateDto } from '../dtos/resume-update.dto';
import { ResumeOutputDto } from '../dtos/resume-output.dto';
import { MediaUploadService } from '../../media/services/media.services';
import { File as MulterFile } from 'multer';

@Injectable()
export class ResumeService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Resume) private readonly resumeRepo: Repository<Resume>,
    @InjectRepository(ResumeEducation)
    private resumeEduRepo: Repository<ResumeEducation>,
    @InjectRepository(ResumeCareer)
    private resumeCareerRepo: Repository<ResumeCareer>,
    @InjectRepository(ResumeCertification)
    private resumeCertRepo: Repository<ResumeCertification>,
    @InjectRepository(ResumeLanguage)
    private resumeLangRepo: Repository<ResumeLanguage>,
    private readonly i18n: I18nService,
    private readonly dataSource: DataSource,
    private readonly mediaUploadService: MediaUploadService,
  ) {}

  async getResume(userId: string): Promise<ResumeOutputDto> {
    const resumes = await this.resumeRepo.findOne({
      where: { user: { id: userId } },
      relations: [
        'educations',
        'careers',
        'certifications',
        'languages',
        'user',
        'user.profile',
      ],
    });

    return plainToInstance(ResumeOutputDto, resumes);
  }

  async getResumeById(id: string): Promise<ResumeOutputDto> {
    const resume = await this.resumeRepo.findOne({
      where: { id },
      relations: ['educations', 'careers', 'certifications', 'languages'],
    });
    const entityResume = await this.i18n.t('args.entity.resume');
    if (!resume) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityResume } }));    
    return plainToInstance(ResumeOutputDto, resume);
  }

  async findJobResumeByUser(id: string): Promise<ResumeOutputDto> {
    return this.getResume(id);
  }

  async getUserResumeById(
    id: string,
    userId: string,
  ): Promise<ResumeOutputDto> {
    const resume = await this.resumeRepo.findOne({
      where: { id, user: { id: userId } },
      relations: ['educations', 'careers', 'certifications', 'languages'],
    });
    const entityResume = await this.i18n.t('args.entity.resume');
    if (!resume) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityResume } }));    
    return plainToInstance(ResumeOutputDto, resume);
  }

  async createResume(
    userId: string,
    dto: ResumeInputDto,
    files: { [key: string]: File[] },
  ): Promise<ResumeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await this.userRepo.findOneByOrFail({ id: userId });

      const {
        personalResume = [],
        selfIntroduction = [],
        portfolio = [],
        topikOrEnglishTranscript = [],
        relatedQualifications = [],
        koreanLangCourseCertAtDomesticUni = [],
        etc = [],
      } = files || {};

      const uploadFiles = async (fileGroup: File[]) =>
        await this.uploadFilesToS3(fileGroup, 'document');

      // Create the resume
      const resume = queryRunner.manager.create(Resume, {
        title: dto.title,
        gender: dto.gender,
        yearOfBirth: dto.yearOfBirth,
        email: dto.email,
        primaryOccupation: dto.primaryOccupation,
        secondaryOccupation: dto.secondaryOccupation,
        jobsAndSkills: dto.jobsAndSkills,
        desiredSalary: dto.desiredSalary,
        salaryType: dto.salaryType,
        jobSeekerStatus: dto.jobSeekerStatus,
        jobSeekerScore: dto.jobSeekerScore,
        resumeCompletion: 0,
        user,
        personalResume: await uploadFiles(personalResume),
        selfIntroduction: await uploadFiles(selfIntroduction),
        portfolio: await uploadFiles(portfolio),
        topikOrEnglishTranscript: await uploadFiles(topikOrEnglishTranscript),
        relatedQualifications: await uploadFiles(relatedQualifications),
        koreanLangCourseCertAtDomesticUni: await uploadFiles(
          koreanLangCourseCertAtDomesticUni,
        ),
        etc: await uploadFiles(etc),
      });

      await queryRunner.manager.save(resume);

      // Create and save related entities
      if (dto.educations?.length) {
        const educations = dto.educations.map((e) => {
          const entity = this.resumeEduRepo.create(e);
          entity.resume = resume;
          return entity;
        });
        await queryRunner.manager.save(educations);
      }

      if (dto.careers?.length) {
        const careers = dto.careers.map((c) => {
          const entity = this.resumeCareerRepo.create({
            ...c,
          });
          entity.resume = resume;
          return entity;
        });
        await queryRunner.manager.save(careers);
      }

      if (dto.certifications?.length) {
        const certifications = dto.certifications.map((c) => {
          const entity = this.resumeCertRepo.create(c);
          entity.resume = resume;
          return entity;
        });
        await queryRunner.manager.save(certifications);
      }

      if (dto.languages?.length) {
        const languages = dto.languages.map((l) => {
          const entity = this.resumeLangRepo.create(l);
          entity.resume = resume;
          return entity;
        });
        await queryRunner.manager.save(languages);
      }

      await queryRunner.commitTransaction();

      const result = await this.getResumeById(resume.id);
      return plainToInstance(ResumeOutputDto, result);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async updateResume(
    id: string,
    userId: string,
    dto: ResumeUpdateDto,
  ): Promise<ResumeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const resume = await queryRunner.manager.findOne(Resume, {
        where: { id, user: { id: userId } },
        relations: ['educations', 'careers', 'certifications', 'languages'],
      });

      const entityResume = await this.i18n.t('args.entity.resume');
      if (!resume) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityResume } }));
      // Update the resume fields
      Object.assign(resume, dto);
      await queryRunner.manager.save(resume);

      if (dto.educations?.length) {
        await this.upsertEducations(resume, dto.educations, queryRunner);
      }
      if (dto.careers?.length) {
        await this.upsertCareers(resume, dto.careers, queryRunner);
      }
      if (dto.certifications?.length) {
        await this.upsertCertifications(
          resume,
          dto.certifications,
          queryRunner,
        );
      }
      if (dto.languages?.length) {
        await this.upsertLanguages(resume, dto.languages, queryRunner);
      }

      await queryRunner.commitTransaction();

      const result = await this.getResumeById(resume.id);
      return plainToInstance(ResumeOutputDto, result);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async upsertCareers(
    resume: Resume,
    incoming: Partial<ResumeCareer>[],
    queryRunner: QueryRunner,
  ): Promise<void> {
    const existingEntities = await this.resumeCareerRepo.find({
      where: { resume: { id: resume.id } },
    });

    if (existingEntities.length) {
      await queryRunner.manager.remove(ResumeCareer, existingEntities);
    }

    const newCareers = incoming.map((item) =>
      this.resumeCareerRepo.create({ ...item, resume }),
    );

    if (newCareers.length) {
      await queryRunner.manager.save(newCareers);
    }
  }

  private async upsertCertifications(
    resume: Resume,
    incoming: Partial<ResumeCertification>[],
    queryRunner: QueryRunner,
  ): Promise<void> {
    const existingEntities = await this.resumeCertRepo.find({
      where: { resume: { id: resume.id } },
    });

    if (existingEntities.length) {
      await queryRunner.manager.remove(ResumeCertification, existingEntities);
    }

    const newCertifications = incoming.map((item) =>
      this.resumeCertRepo.create({ ...item, resume }),
    );

    if (newCertifications.length) {
      await queryRunner.manager.save(newCertifications);
    }
  }

  private async upsertEducations(
    resume: Resume,
    incoming: Partial<ResumeEducation>[],
    queryRunner: QueryRunner,
  ): Promise<void> {
    try {
      const existingEntities = await this.resumeEduRepo.find({
        where: { resume: { id: resume.id } },
      });

      if (existingEntities.length) {
        await queryRunner.manager.remove(ResumeEducation, existingEntities);
      }

      const newEducations = incoming.map((item) =>
        this.resumeEduRepo.create({ ...item, resume }),
      );

      if (newEducations.length) {
        await queryRunner.manager.save(newEducations);
      }
    } catch (err) {
      throw err;
    }
  }

  private async upsertLanguages(
    resume: Resume,
    incoming: Partial<ResumeLanguage>[],
    queryRunner: QueryRunner,
  ): Promise<void> {
    const existingEntities = await this.resumeLangRepo.find({
      where: { resume: { id: resume.id } },
    });

    if (existingEntities.length) {
      await queryRunner.manager.remove(ResumeLanguage, existingEntities);
    }

    const newLanguages = incoming.map((item) =>
      this.resumeLangRepo.create({ ...item, resume }),
    );

    if (newLanguages.length) {
      await queryRunner.manager.save(newLanguages);
    }
  }

  private async uploadFilesToS3(
    files: File[] = [],
    label: 'document' | 'image',
  ): Promise<string[]> {
    if (!Array.isArray(files) || files.length === 0) return [];

    const uploadedUrls = await Promise.all(
      files.map((file) =>
        this.mediaUploadService.uploadToS3(file, 'resume', label),
      ),
    );

    return uploadedUrls;
  }

  async deleteResume(id: string, userId: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const resume = await queryRunner.manager.findOne(Resume, {
        where: { id, user: { id: userId } },
      });

      const entityResume = await this.i18n.t('args.entity.resume');
      if (!resume) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityResume } }));
      // Now remove the resume itself
      await queryRunner.manager.remove(Resume, resume);

      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
