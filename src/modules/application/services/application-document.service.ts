import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JobApplicationDocument } from '../entities/job-application-document.entity';
import { SchoolApplicationDocument } from '../entities/school-application-document.entity';
import { SchoolApplication } from '../entities/school-application.entity';
import { JobApplication } from '../entities/job-application.entity';
import { User } from '../../user/entities/user.entity';
import {
  JobApplicationDocumentType,
  SchoolApplicationDocumentType,
  SchoolApplicationDocumentStatus,
  JobApplicationDocumentStatus,
} from '../enums/application.enum';
import { File as MulterFile } from 'multer';
import { MediaUploadService } from '../../media/services/media.services';
import {
  SchoolApplicationDocumentInputDto,
  BulkSchoolApplicationDocumentStatusUpdateDto,
} from '../dtos/school-application-input.dto';
import {
  BulkJobApplicationDocumentStatusUpdateDto,
  JobApplicationDocumentInputDto,
} from '../dtos/job-application-input.dto';
import { SchoolApplicationDocumentDto } from '../dtos/school-application-output.dto';
import { JobApplicationDocumentDto } from '../dtos/job-application-output.dto';
import { plainToInstance } from 'class-transformer';
import { StudentType } from '../enums/application.enum';
import { I18nService, I18nContext } from "nestjs-i18n";

@Injectable()
export class ApplicationDocumentService {
  constructor(
    @InjectRepository(SchoolApplicationDocument)
    private readonly schoolDocRepo: Repository<SchoolApplicationDocument>,
    @InjectRepository(JobApplicationDocument)
    private readonly jobDocRepo: Repository<JobApplicationDocument>,

    @InjectRepository(SchoolApplication)
    private readonly schoolAppRepo: Repository<SchoolApplication>,

    @InjectRepository(JobApplication)
    private readonly jobAppRepo: Repository<JobApplication>,
    private readonly mediaUploadService: MediaUploadService,

    private readonly i18n: I18nService,
  ) {}

  async updateSchoolDocuments(
    applicationId: string,
    dto: SchoolApplicationDocumentInputDto,
    user: User,
  ): Promise<SchoolApplicationDocumentDto> {
    try {
      const { documentType } = dto;

      // Step 1: Find the school application
      const application = await this.schoolAppRepo.findOne({
        where: { id: applicationId, user: { id: user.id } },
      });

      const entityApplication = await this.i18n.t('args.entity.application');
      if (!application) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityApplication } }));

      // Step 2: Find existing document for the given type
      let doc = await this.schoolDocRepo.findOne({
        where: {
          schoolApplication: { id: applicationId },
          documentType: documentType,
        },
      });

      // Step 3: Create or update record
      if (!doc) {
        doc = this.schoolDocRepo.create({
          schoolApplication: application,
          documentType,
          fileUrls: dto.files,
          confirmationResult: SchoolApplicationDocumentStatus.AWAIT_REVIEW,
        });
      } else {
        // Append new file URLs to record
        doc.documentType = documentType;
        doc.fileUrls = dto.files || [];
        doc.confirmationResult = SchoolApplicationDocumentStatus.AWAIT_REVIEW;
      }

      const saved = await this.schoolDocRepo.save(doc);
      return plainToInstance(SchoolApplicationDocumentDto, saved, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('error: ', error);
      throw error;
    }
  }

  async updateJobDocumentStatus(
    applicationId: string,
    dto: BulkJobApplicationDocumentStatusUpdateDto,
  ): Promise<JobApplicationDocumentDto[]> {
    try {
      const results: JobApplicationDocumentDto[] = [];

      console.log('updates: ', dto);

      if (dto.documents?.length) {
        for (const itm of dto.documents) {
          const doc = await this.jobDocRepo.findOne({
            where: {
              id: itm.id,
              jobApplication: { id: applicationId },
            },
          });

          if (!doc) {
            const entityDocument = await this.i18n.t('args.entity.document');
            throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: `${entityDocument} ${itm.id}` } }));
          }

          doc.confirmationResult = itm.documentStatus;
          doc.reason = itm.note;

          results.push(await this.jobDocRepo.save(doc));
        }
      }

      return plainToInstance(JobApplicationDocumentDto, results, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('error: ', error);
      throw error;
    }
  }

  async updateSchoolDocumentStatus(
    applicationId: string,
    dto: BulkSchoolApplicationDocumentStatusUpdateDto,
  ): Promise<SchoolApplicationDocumentDto[]> {
    try {
      const results: SchoolApplicationDocument[] = [];

      if (dto.documents?.length) {
        for (const itm of dto.documents) {
          const doc = await this.schoolDocRepo.findOne({
            where: {
              id: itm.id,
              schoolApplication: { id: applicationId },
            },
          });

          if (!doc) {
            const entityDocument = await this.i18n.t('args.entity.document');
            throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: `${entityDocument} ${itm.id}` } }));
          }

          doc.confirmationResult = itm.documentStatus;
          doc.reason = itm.note;

          results.push(await this.schoolDocRepo.save(doc));
        }
      }

      return plainToInstance(SchoolApplicationDocumentDto, results, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('error: ', error);
      throw error;
    }
  }

  async updateJobDocuments(
    applicationId: string,
    dto: JobApplicationDocumentInputDto,
    user: User,
  ): Promise<JobApplicationDocumentDto> {
    try {
      const { documentType } = dto;

      // Step 1: Find the school application
      const application = await this.jobAppRepo.findOne({
        where: { id: applicationId, user: { id: user.id } },
      });

      const entityApplication = await this.i18n.t('args.entity.application');
      if (!application) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityApplication } }));

      // Step 2: Find existing document for the given type
      let doc = await this.jobDocRepo.findOne({
        where: {
          jobApplication: { id: applicationId },
          documentType: documentType,
        },
      });

      // Step 3: Create or update record
      if (!doc) {
        doc = this.jobDocRepo.create({
          jobApplication: application,
          documentType,
          fileUrls: dto.files || [],
          confirmationResult: JobApplicationDocumentStatus.AWAIT_REVIEW,
        });
      } else {
        // Append new file URLs to record
        doc.fileUrls = dto.files || [];
        doc.documentType = documentType;
        doc.confirmationResult = JobApplicationDocumentStatus.AWAIT_REVIEW;
      }

      const saved = await this.jobDocRepo.save(doc);
      return plainToInstance(JobApplicationDocumentDto, saved, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('error: ', error);
      throw error;
    }
  }
  async fetchJobDocuments(
    applicationId: string,
  ): Promise<JobApplicationDocumentDto[]> {
    const application = await this.jobAppRepo.findOne({
      where: { id: applicationId },
      relations: ['jobNotice'],
    });

    if (!application) {
      const entityApplication = await this.i18n.t('args.entity.application');
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityApplication } }));
    }

    const additionalDocTypes: string[] =
      application.jobNotice.additionalDocuments?.map((doc) => doc.name) || [];

    const qb = this.jobDocRepo.createQueryBuilder('doc')
      .leftJoinAndSelect('doc.jobApplication', 'jobApplication')
      .leftJoinAndSelect('jobApplication.jobNotice', 'jobNotice')
      .where('jobApplication.id = :applicationId', { applicationId });

    if (additionalDocTypes.length > 0) {
      qb.orWhere(
        '(jobApplication.id = :applicationId AND doc.documentType IN (:...docTypes))',
        { applicationId, docTypes: additionalDocTypes },
      );
    }

    const docs = await qb.getMany();


    return plainToInstance(JobApplicationDocumentDto, docs, {
      excludeExtraneousValues: true,
    });
  }

  async fetchSchoolDocuments(
    applicationId: string,
  ): Promise<SchoolApplicationDocumentDto[]> {

    const application = await this.schoolAppRepo.findOne({
      where: { id: applicationId },
      relations: ['schoolNotice'],
    });
    if (!application) {
      const entityApplication = await this.i18n.t('args.entity.application');
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityApplication } }));
    }

    let additionalDocTypes: string[] = [];

    const additionalDocs = application.schoolNotice.additionalDocuments;

    if (application.studentType === StudentType.NEW) {
      const newStudents = Array.isArray(additionalDocs)
        ? additionalDocs[0]?.newStudents
        : additionalDocs?.newStudents;
      additionalDocTypes = newStudents.map(doc => doc.name);
    }
    if (application.studentType === StudentType.TRANSFER) {
      const transferStudents = Array.isArray(additionalDocs)
        ? additionalDocs[0]?.transferStudents
        : additionalDocs?.transferStudents;
      additionalDocTypes = transferStudents.map(doc => doc.name);
    }

    const qb = this.schoolDocRepo.createQueryBuilder('doc')
      .leftJoinAndSelect('doc.schoolApplication', 'schoolApplication')
      .leftJoinAndSelect('schoolApplication.schoolNotice', 'schoolNotice')
      .where('schoolApplication.id = :applicationId', { applicationId });

    if (additionalDocTypes.length > 0) {
      qb.orWhere(
        '(schoolApplication.id = :applicationId AND doc.documentType IN (:...docTypes))',
        { applicationId, docTypes: additionalDocTypes },
      );
    }

    const docs = await qb.getMany();


    return plainToInstance(SchoolApplicationDocumentDto, docs, {
      excludeExtraneousValues: true,
    });
  }

  async deleteSchoolDocumentFile(
    applicationId: string,
    documentType: SchoolApplicationDocumentType,
    fileUrl: string,
    user: User,
  ): Promise<void> {
    const doc = await this.schoolDocRepo.findOne({
      where: {
        schoolApplication: { id: applicationId, user: { id: user.id } },
        documentType,
      },
      relations: ['schoolApplication'],
    });

    if (!doc) {
      const entityDocument = await this.i18n.t('args.entity.document');
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityDocument } }));
    }

    if (!doc.fileUrls.includes(fileUrl)) {
      const fieldFileUrl = await this.i18n.t('args.field.fileUrl');
      throw new BadRequestException(await this.i18n.t('common.BAD_REQUEST', { args: { field: fieldFileUrl } }));
    }

    // Remove the file from S3
    // await this.mediaUploadService.deleteFileFromS3(fileUrl);

    // Filter out the deleted URL
    doc.fileUrls = doc.fileUrls.filter((url) => url !== fileUrl);

    // If no files remain, optionally delete the entire document
    if (doc.fileUrls.length === 0) {
      await this.schoolDocRepo.remove(doc);
    } else {
      await this.schoolDocRepo.save(doc);
    }
  }

  async deleteJobDocumentFile(
    applicationId: string,
    documentType: JobApplicationDocumentType,
    fileUrl: string,
    user: User,
  ): Promise<void> {
    const doc = await this.jobDocRepo.findOne({
      where: {
        jobApplication: { id: applicationId, user: { id: user.id } },
        documentType,
      },
      relations: ['jobApplication'],
    });

    if (!doc) {
      const entityDocument = await this.i18n.t('args.entity.document');
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityDocument } }));
    }

    if (!doc.fileUrls.includes(fileUrl)) {
      const fieldFileUrl = await this.i18n.t('args.field.fileUrl');
      throw new BadRequestException(await this.i18n.t('common.BAD_REQUEST', { args: { field: fieldFileUrl } }));
    }

    // Remove the file from S3
    // await this.mediaUploadService.deleteFileFromS3(fileUrl);

    // Filter out the deleted URL
    doc.fileUrls = doc.fileUrls.filter((url) => url !== fileUrl);

    // If no files remain, optionally delete the entire document
    if (doc.fileUrls.length === 0) {
      await this.jobDocRepo.remove(doc);
    } else {
      await this.jobDocRepo.save(doc);
    }
  }
}
