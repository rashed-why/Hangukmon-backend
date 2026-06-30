import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, QueryRunner } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { I18nService } from 'nestjs-i18n';
import { User } from '../../user/entities/user.entity';
import { StudyResume } from '../entities/resume_study_abroad.entity';
import { SchoolResumeInputDto } from '../dtos/resume-study-abroad-input.dto';
import { SchoolResumeUpdateDto } from '../dtos/resume-study-abroad-update.dto';
import { SchoolResumeOutputDto } from '../dtos/resume-study-abroad-output.dto';
import { MediaUploadService } from '../../media/services/media.services';

import { File as MulterFile } from 'multer';

@Injectable()
export class SchoolResumeService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(StudyResume)
    private readonly resumeRepo: Repository<StudyResume>,
    private readonly i18n: I18nService,
    private readonly dataSource: DataSource,
    private readonly mediaUploadService: MediaUploadService,
  ) {}

  async getResume(userId: string): Promise<SchoolResumeOutputDto> {
    const resumes = await this.resumeRepo.findOne({
      where: { user: { id: userId } },
    });

    return plainToInstance(SchoolResumeOutputDto, resumes);
  }

  async getResumeById(id: string): Promise<SchoolResumeOutputDto> {
    const resume = await this.resumeRepo.findOne({
      where: { id },
    });
    const entityResume = await this.i18n.t('args.entity.resume');
    if (!resume) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityResume } }));
    return plainToInstance(SchoolResumeOutputDto, resume);
  }

  async findStudyResumeByUser(id: string): Promise<SchoolResumeOutputDto> {
    return this.getResume(id);
  }

  async getUserResumeById(
    id: string,
    userId: string,
  ): Promise<SchoolResumeOutputDto> {
    const resume = await this.resumeRepo.findOne({
      where: { id, user: { id: userId } },
    });
    const entityResume = await this.i18n.t('args.entity.resume');
    if (!resume) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityResume } }));
    return plainToInstance(SchoolResumeOutputDto, resume);
  }

  async createResume(
    userId: string,
    dto: SchoolResumeInputDto,
    files: { [key: string]: File[] },
  ): Promise<SchoolResumeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await this.userRepo.findOneByOrFail({ id: userId });

      const {
        proofOfUniversityAttendance = [],
        universityTranscript = [],
        certOfForeignNationalityFather = [],
        applicationForAdmission = [],
        selfIntroduction = [],
        academicConsentForm = [],
        highSchoolGraduationCert = [],
        highSchoolTranscript = [],
        certOfForeignNationalityMother = [],
        certOfForeignNationalityApplicant = [],
        certOfFamilyRelationship = [],
        copyOfAlienRegCard = [],
        topikOrEnglishTranscript = [],
        bankStatement = [],
        koreanLangCourseCertAtDomesticUni = [],
        etc = [],
      } = files || {};

      const uploadFiles = async (fileGroup: File[]) =>
        await this.uploadFilesToS3(fileGroup, 'document');

      const resume = queryRunner.manager.create(StudyResume, {
        user,
        email: dto.email,
        yearOfBirth: dto.yearOfBirth,
        studentType: dto.studentType,
        proofOfUniversityAttendance: await uploadFiles(
          proofOfUniversityAttendance,
        ),
        universityTranscript: await uploadFiles(universityTranscript),
        certOfForeignNationalityFather: await uploadFiles(
          certOfForeignNationalityFather,
        ),
        applicationForAdmission: await uploadFiles(applicationForAdmission),
        selfIntroduction: await uploadFiles(selfIntroduction),
        academicConsentForm: await uploadFiles(academicConsentForm),
        highSchoolGraduationCert: await uploadFiles(highSchoolGraduationCert),
        highSchoolTranscript: await uploadFiles(highSchoolTranscript),
        certOfForeignNationalityMother: await uploadFiles(
          certOfForeignNationalityMother,
        ),
        certOfForeignNationalityApplicant: await uploadFiles(
          certOfForeignNationalityApplicant,
        ),
        certOfFamilyRelationship: await uploadFiles(certOfFamilyRelationship),
        copyOfAlienRegCard: await uploadFiles(copyOfAlienRegCard),
        topikOrEnglishTranscript: await uploadFiles(topikOrEnglishTranscript),
        bankStatement: await uploadFiles(bankStatement),
        koreanLangCourseCertAtDomesticUni: await uploadFiles(
          koreanLangCourseCertAtDomesticUni,
        ),
        etc: await uploadFiles(etc),
      });

      await queryRunner.manager.save(resume);
      await queryRunner.commitTransaction();

      const result = await this.getResumeById(resume.id);
      return plainToInstance(SchoolResumeOutputDto, result);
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
    dto: SchoolResumeUpdateDto,
  ): Promise<SchoolResumeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const resume = await queryRunner.manager.findOne(StudyResume, {
        where: { id, user: { id: userId } },
      });

      const entityResume = await this.i18n.t('args.entity.resume');
      if (!resume) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityResume } }));
      // === Update simple fields ===
      queryRunner.manager.merge(StudyResume, resume, {
        ...dto,
        updatedAt: new Date(),
      });

      await queryRunner.manager.save(resume);
      await queryRunner.commitTransaction();

      const result = await this.getResumeById(resume.id);
      return plainToInstance(SchoolResumeOutputDto, result);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async uploadFilesToS3(
    files: File[] = [],
    label: 'document' | 'image',
  ): Promise<string[]> {
    if (!Array.isArray(files) || files.length === 0) return [];

    const uploadedUrls = await Promise.all(
      files.map((file) =>
        this.mediaUploadService.uploadToS3(file, 'resume-study', label),
      ),
    );

    return uploadedUrls;
  }

  async deleteResume(id: string, userId: string): Promise<void> {
    const resume = await this.resumeRepo.findOne({
      where: { id, user: { id: userId } },
    });
    const entityResume = await this.i18n.t('args.entity.resume');
    if (!resume) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityResume } }));

    const fileFields: (keyof StudyResume)[] = [
      'proofOfUniversityAttendance',
      'universityTranscript',
      'certOfForeignNationalityFather',
      'applicationForAdmission',
      'selfIntroduction',
      'academicConsentForm',
      'highSchoolGraduationCert',
      'highSchoolTranscript',
      'certOfForeignNationalityApplicant',
      'certOfForeignNationalityMother',
      'certOfFamilyRelationship',
      'copyOfAlienRegCard',
      'topikOrEnglishTranscript',
      'bankStatement',
      'koreanLangCourseCertAtDomesticUni',
      'etc',
    ];

    // Delete files from S3
    for (const field of fileFields) {
      const files = resume[field] as string[] | null;
      if (Array.isArray(files) && files.length) {
        for (const file of files) {
          await this.mediaUploadService.deleteFromS3(file);
        }
      }
    }

    // Delete the resume record
    await this.resumeRepo.remove(resume);
  }
}
