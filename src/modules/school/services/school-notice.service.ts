import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { School } from '../entities/school.entity';
import { SchoolNotice } from '../entities/school_notice.entity';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';
import { ScrapNotice } from '../../scrap/entities/scrap-notice.entity';
import { RecentlyViewedNotice } from '../../scrap/entities/recently-viewed-notice.entity';
import { SchoolNoticeInputDto } from '../dtos/school-notice-input.dto';
import { SchoolNoticeUpdateDto } from '../dtos/school-notice-update.dto';
import { AdminSchoolNoticeQueryDto } from '../../user/dtos/common-query.dto';
import {
  AdditionalDocumentDto,
  SchoolNoticeOutputDto,
} from '../dtos/school-notice-output.dto';
import { SchoolNoticeQueryDto } from '../dtos/school-notice-query.dto';
import { PartialUpdateSchoolNoticeDto } from '../dtos/school-notice-partial-update.dto';
import { CorporateNoticeOutputDto } from '../../corporate/dtos/corporate-notice-output.dto';
import { plainToInstance } from 'class-transformer';
import { MediaUploadService } from '../../media/services/media.services';
import { I18nService } from 'nestjs-i18n';
import {
  GraduationCategory,
  DegreeType,
  Specialities,
  SituationEnum,
  ExposeEnum,
} from '../enums/school.enums';
import {
  JobNoticeTypeEnum,
  Occupation,
} from '../../corporate/enums/corporate.enums';
import { ScrapNoticeType } from '../../scrap/enums/scrap.enums';
import { subDays, startOfDay, endOfDay } from 'date-fns';
import { User } from '../../user/entities/user.entity';
import {
  MajorRegionSubregions,
  getRegionPrefixes,
  MajorRegion,
} from '../../common/enums/user.enum';

@Injectable()
export class SchoolNoticeService {
  constructor(
    @InjectRepository(SchoolNotice)
    private readonly repo: Repository<SchoolNotice>,

    @InjectRepository(JobNotice)
    private readonly jobRepo: Repository<JobNotice>,

    @InjectRepository(RecentlyViewedNotice)
    private readonly recentlyViewedRepo: Repository<RecentlyViewedNotice>,

    @InjectRepository(ScrapNotice)
    private readonly scrapNoticeRepo: Repository<ScrapNotice>,

    private readonly i18n: I18nService,
    private readonly dataSource: DataSource,
    private readonly mediaUploadService: MediaUploadService,
  ) {}

  async findAll(
    page = 1,
    limit = 10,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
    filters: SchoolNoticeQueryDto,
    userId?: string,
  ): Promise<[(SchoolNoticeOutputDto | CorporateNoticeOutputDto)[], number]> {
    try {
      // Start with base queries for both notice types
      const schoolQb = this.repo
        .createQueryBuilder('notice')
        .leftJoinAndSelect('notice.school', 'school')
        .leftJoinAndSelect('school.images', 'school_images')
        .leftJoinAndSelect('notice.applications', 'applications')
        .addOrderBy('school_images.sortOrder', 'ASC')
        .addOrderBy('school_images.createdAt', 'ASC')
        .addOrderBy('school_images.id', 'ASC')
        .where('notice.deadlineEnd >= :now', { now: new Date() })
        .andWhere('notice.situation != :situation', {
          situation: SituationEnum.DEADLINE,
        })
        .andWhere('notice.expose = :expose', { expose: ExposeEnum.EXPOSE });

      const jobQb = this.jobRepo
        .createQueryBuilder('job_notices')
        .leftJoinAndSelect('job_notices.school', 'school')
        .leftJoinAndSelect('job_notices.applications', 'applications')
        .where('job_notices.type = :type', { type: JobNoticeTypeEnum.SCHOOL })
        .andWhere('job_notices.deadlineEnd >= :now', { now: new Date() })
        .andWhere('job_notices.situation != :situation', {
          situation: SituationEnum.DEADLINE,
        })
        .andWhere('job_notices.expose = :expose', {
          expose: ExposeEnum.EXPOSE,
        });

      // Apply filters to query builders
      const {
        region = [],
        specialities = [],
        degree = [],
        education = [],
        occupation = [],
      } = filters || {};

      // Handle region filter
      if (region.length) {
        const subregions = region.flatMap(
          (major) => MajorRegionSubregions[major],
        );

        // Get prefixes for each selected region
        const regionPrefixes = region
          .flatMap((major) => getRegionPrefixes(major as MajorRegion))
          .filter(Boolean); // Filter out any undefined or empty values

        // Only add the condition if we have valid prefixes
        if (regionPrefixes.length > 0) {
          // Build prefix OR condition for school notices (using 'notice' alias)
          const schoolPrefixConditions = regionPrefixes
            .map((prefix, idx) => `notice.region LIKE :prefix${idx}`)
            .join(' OR ');

          // Build prefix OR condition for job notices (using 'job_notices' alias)
          const jobPrefixConditions = regionPrefixes
            .map((prefix, idx) => `job_notices.region LIKE :prefix${idx}`)
            .join(' OR ');

          const prefixParams = {};
          regionPrefixes.forEach((prefix, idx) => {
            prefixParams[`prefix${idx}`] = `${prefix}%`;
          });

          // Apply the region filter with the correct table alias for each query
          schoolQb.andWhere(`(${schoolPrefixConditions})`, prefixParams);
          jobQb.andWhere(`(${jobPrefixConditions})`, prefixParams);
        }
      }

      // Alternative approach
      if (specialities.length && !filters.occupation) {
        // Convert string values to proper enum keys and get enum values
        const specialityValues = specialities
          .map((key) => Specialities[key as keyof typeof Specialities])
          .filter(Boolean);

        // For PostgreSQL enum arrays, we need a different approach
        // Create an ANY condition that matches any of the provided specialities
        schoolQb.andWhere(
          'notice.specialities && ARRAY[:...specialities]::school_notices_specialities_enum[]',
          {
            specialities: specialityValues,
          },
        );
      }

      // Handle degree filter
      if (degree.length) {
        // Convert string values to proper enum keys
        const degreeValues = degree
          .map((key) => DegreeType[key as keyof typeof DegreeType])
          .filter(Boolean);
        schoolQb.andWhere('notice.degree IN (:...degree)', {
          degree: degreeValues,
        });
      }

      // Handle education filter
      if (education.length) {
        // Convert string values to proper enum keys
        const educationValue =
          GraduationCategory[education[0] as keyof typeof GraduationCategory];

        schoolQb.andWhere('notice.education = :education', {
          education: educationValue,
        });

        jobQb.andWhere('job_notices.education = :education', {
          education: educationValue,
        });
      }

      // Handle occupation filter
      if (occupation.length && !filters.specialities) {
        // For each occupation, build an array of actual enum values
        const occupationValues = occupation
          .map((key) => Occupation[key as keyof typeof Occupation])
          .filter(Boolean);

        // Convert to proper JSON array for PostgreSQL
        const occupationArray = JSON.stringify(occupationValues);

        jobQb.andWhere('job_notices.occupation @> :occupation::jsonb', {
          occupation: occupationArray,
        });
      }

      // Execute queries only if filters don't exclude them
      let schoolRaw: SchoolNotice[] = [];
      let jobRaw: JobNotice[] = [];

      schoolRaw = await schoolQb.getMany();
      jobRaw = await jobQb.getMany();

      // Map to DTOs
      let schoolNotices = plainToInstance(SchoolNoticeOutputDto, schoolRaw, {
        excludeExtraneousValues: true,
      }).map((n) => ({ ...n, noticeType: JobNoticeTypeEnum.SCHOOL }));

      let jobNotices = plainToInstance(CorporateNoticeOutputDto, jobRaw, {
        excludeExtraneousValues: true,
      }).map((n) => ({ ...n, noticeType: JobNoticeTypeEnum.CORPORATE }));

      // Add scrap information if userId provided
      if (userId) {
        const scrapped = await this.scrapNoticeRepo.find({
          where: { user: { id: userId } },
          select: ['noticeId', 'noticeType'],
        });

        const scrapSchool = new Set(
          scrapped
            .filter((s) => s.noticeType === ScrapNoticeType.SCHOOL)
            .map((s) => s.noticeId),
        );

        const scrapJob = new Set(
          scrapped
            .filter((s) => s.noticeType === ScrapNoticeType.CORPORATE)
            .map((s) => s.noticeId),
        );

        schoolNotices = schoolNotices.map((n) => ({
          ...n,
          scrap: scrapSchool.has(n.id),
        }));

        jobNotices = jobNotices.map((n) => ({
          ...n,
          scrap: scrapJob.has(n.id),
        }));
      }

      // Merge results
      const filtered = [...schoolNotices, ...jobNotices];

      // Sort and paginate
      filtered.sort((a, b) => {
        const valA = new Date(a[sortBy] || a.createdAt).getTime();
        const valB = new Date(b[sortBy] || b.createdAt).getTime();
        return sortOrder === 'ASC' ? valA - valB : valB - valA;
      });

      const total = filtered.length;
      const paginated = filtered.slice((page - 1) * limit, page * limit);

      return [paginated, total];
    } catch (error) {
      console.log('error: ', error);
      throw error;
    }
  }

  async findAllSchoolNotices(
    page = 1,
    limit = 10,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
    filters: AdminSchoolNoticeQueryDto,
  ): Promise<[(SchoolNoticeOutputDto | CorporateNoticeOutputDto)[], number]> {
    try {
      const { status, exposure, start_date, end_date, dateRange, search } =
        filters;

      // Clear manual dates if dateRange is provided
      let startDate: Date | null = null;
      let endDate: Date | null = null;

      if (dateRange) {
        const today = new Date();

        switch (dateRange) {
          case 'today':
            startDate = startOfDay(today);
            endDate = endOfDay(today);
            break;
          case 'yesterday':
            const yesterday = subDays(today, 1);
            startDate = startOfDay(yesterday);
            endDate = endOfDay(yesterday);
            break;
          case '1_week':
            startDate = startOfDay(subDays(today, 7));
            endDate = endOfDay(today);
            break;
          case '1_month':
            startDate = startOfDay(subDays(today, 30));
            endDate = endOfDay(today);
            break;
          case '3_months':
            startDate = startOfDay(subDays(today, 90));
            endDate = endOfDay(today);
            break;
          default:
            break;
        }
      } else {
        startDate = start_date ? new Date(start_date) : null;
        endDate = end_date ? new Date(end_date) : null;
      }

      // ---------- School Notices Query ----------
      const schoolQb = this.repo
        .createQueryBuilder('school_notices')
        .leftJoinAndSelect('school_notices.school', 'school')
        .leftJoinAndSelect('school_notices.applications', 'applications');

      if (status?.length) {
        schoolQb.andWhere('school_notices.situation IN (:...status)', {
          status,
        });
      }

      if (exposure?.length) {
        schoolQb.andWhere('school_notices.expose IN (:...exposure)', {
          exposure,
        });
      }

      if (startDate && endDate) {
        schoolQb.andWhere(
          'school_notices.deadlineEnd BETWEEN :startDate AND :endDate',
          { startDate, endDate },
        );
      } else if (startDate) {
        schoolQb.andWhere('school_notices.deadlineEnd >= :startDate', {
          startDate,
        });
      } else if (endDate) {
        schoolQb.andWhere('school_notices.deadlineEnd <= :endDate', {
          endDate,
        });
      }

      if (search) {
        schoolQb.andWhere(
          `(
            school_notices.title ILIKE :search
            OR school_notices.title_en ILIKE :search
            OR school_notices.title_vi ILIKE :search
            OR school.name ILIKE :search
            OR school.name_en ILIKE :search
            OR school.name_vi ILIKE :search
          )`,
          {
            search: `%${search}%`,
          },
        );
      }

      const schoolRaw = await schoolQb.getMany();

      // ---------- Job Notices Query ----------
      const jobQb = this.jobRepo
        .createQueryBuilder('job_notices')
        .leftJoinAndSelect('job_notices.school', 'school')
        .where('job_notices.type = :type', { type: JobNoticeTypeEnum.SCHOOL });

      if (status?.length) {
        jobQb.andWhere('job_notices.situation IN (:...status)', { status });
      }

      if (exposure?.length) {
        jobQb.andWhere('job_notices.expose IN (:...exposure)', { exposure });
      }
      if (startDate && endDate) {
        jobQb.andWhere(
          'job_notices.deadlineEnd BETWEEN :startDate AND :endDate',
          { startDate, endDate },
        );
      } else if (startDate) {
        jobQb.andWhere('job_notices.deadlineEnd >= :startDate', { startDate });
      } else if (endDate) {
        jobQb.andWhere('job_notices.deadlineEnd <= :endDate', { endDate });
      }

      if (search) {
        jobQb.andWhere(
          `(
            job_notices.title ILIKE :search
            OR job_notices.title_vi ILIKE :search
            OR job_notices.title_en ILIKE :search
            OR job_notices.education ILIKE :search
            OR job_notices.region ILIKE :search
            OR school.name ILIKE :search
            OR school.name_en ILIKE :search
            OR school.name_vi ILIKE :search
            OR school.region ILIKE :search
            OR school.phoneNumber ILIKE :search
            OR school.websiteUrl ILIKE :search
          )`,
          {
            search: `%${search}%`,
          },
        );
      }

      const jobRaw = await jobQb.getMany();

      // ---------- Map to DTO ----------
      let schoolNotices = plainToInstance(SchoolNoticeOutputDto, schoolRaw, {
        excludeExtraneousValues: true,
      }).map((n) => ({ ...n, noticeType: JobNoticeTypeEnum.SCHOOL }));

      let jobNotices = plainToInstance(CorporateNoticeOutputDto, jobRaw, {
        excludeExtraneousValues: true,
      }).map((n) => ({ ...n, noticeType: JobNoticeTypeEnum.CORPORATE }));

      // ---------- Merge, Sort, Paginate ----------
      const merged = [...schoolNotices, ...jobNotices].sort((a, b) => {
        const valA = new Date(a[sortBy] || a.createdAt).getTime();
        const valB = new Date(b[sortBy] || b.createdAt).getTime();
        return sortOrder === 'ASC' ? valA - valB : valB - valA;
      });

      const total = merged.length;
      const paginated = merged.slice((page - 1) * limit, page * limit);

      return [paginated, total];
    } catch (error) {
      throw error;
    }
  }

  async findOne(id: string, userId?: string): Promise<SchoolNoticeOutputDto> {
    try {
      const schools_notice = await this.repo
        .createQueryBuilder('notice')
        .leftJoinAndSelect('notice.school', 'school')
        .leftJoinAndSelect('school.images', 'school_images')
        .leftJoinAndSelect('notice.applications', 'applications')
        .addOrderBy('school_images.sortOrder', 'ASC')
        .addOrderBy('school_images.createdAt', 'ASC')
        .addOrderBy('school_images.id', 'ASC')
        .where('notice.id = :id', { id })
        .getOne();


      const entitySchoolNotice = await this.i18n.t('args.entity.schoolNotice');
      if (!schools_notice) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchoolNotice } }));

      // Increment viewCount
      await this.repo.increment({ id }, 'viewCount', 1);

      // Create/update recently viewed if user exists
      if (userId) {
        await this.markAsRecentlyViewed(userId, schools_notice);
      }

      return plainToInstance(SchoolNoticeOutputDto, schools_notice, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('error: ', error);
      throw error;
    }
  }

  async findBySchoolId(
    schoolId: string,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
    userId?: string,
  ): Promise<[SchoolNoticeOutputDto[], number]> {
    try {
      const [notices, total] = await this.repo.findAndCount({
        where: {
          school: { id: schoolId },
          deadlineEnd: MoreThanOrEqual(new Date()),
          situation: Not(SituationEnum.DEADLINE),
          expose: ExposeEnum.EXPOSE,
        },
        relations: ['school', 'school.images'],
        order: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      });

      if (userId) {
        const scrapped = await this.scrapNoticeRepo.find({
          where: {
            user: { id: userId },
            noticeType: ScrapNoticeType.SCHOOL,
          },
          select: ['noticeId'],
        });

        const scrappedNoticeIds = new Set(scrapped.map((s) => s.noticeId));

        for (const notice of notices) {
          notice['scrap'] = scrappedNoticeIds.has(notice.id); // Inject `scrap: true/false`
        }
      }

      const output = notices.map((notice) =>
        plainToInstance(SchoolNoticeOutputDto, notice, {
          excludeExtraneousValues: true,
        }),
      );

      // 🌟 If userId is provided, mark scrap flags

      return [output, total];
    } catch (error) {
      throw error;
    }
  }

  async create(
    dto: SchoolNoticeInputDto,
    files: {
      attachments?: File[];
      documentationForms?: File[];
      image: File[];
    },
    userId: string,
  ): Promise<SchoolNoticeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const school = await queryRunner.manager.findOne(School, {
        where: { id: dto.schoolId },
      });

      if (!school) {
        const entitySchool = await this.i18n.t('args.entity.school');

        throw new NotFoundException(await this.i18n.t('common.invalidId', { args: { entity: entitySchool } }));
      }

      const {
        attachments = [],
        documentationForms = [],
        image = [],
      } = files || {};

      const uploadedAttachments: string[] = await this.uploadFilesToS3(
        attachments,
        'document',
      );
      const uploadedDocumentationForms: string[] = await this.uploadFilesToS3(
        documentationForms,
        'document',
      );

      const uploadedImage: string[] = await this.uploadFilesToS3(
        image,
        'image',
      );

      const { additionalDocuments, ...rest } = dto;

      const group = additionalDocuments?.[0] || {};

      const parsedAdditionalDocs = {
        newStudents: (group.newStudents || []).map((doc) => {
          return plainToInstance(AdditionalDocumentDto, doc);
        }),
        transferStudents: (group.transferStudents || []).map((doc) => {
          return plainToInstance(AdditionalDocumentDto, doc);
        }),
      };

      const createdByUser = await queryRunner.manager.findOne(User, {
        where: { id: userId },
      });

      if (!createdByUser) {
        const entityUser = await this.i18n.t('args.entity.user');
        throw new NotFoundException(await this.i18n.t('common.invalidUser', { args: { entity: entityUser } }));
      }

      const schoolNotice = queryRunner.manager.create(SchoolNotice, {
        ...rest,
        attachments: uploadedAttachments,
        additionalDocuments: parsedAdditionalDocs,
        documentationForms: uploadedDocumentationForms,
        image: uploadedImage,
        school,
        specialities: Array.isArray(dto.specialities)
          ? dto.specialities
          : [dto.specialities],
        createdBy: createdByUser,
      });

      await queryRunner.manager.save(schoolNotice);
      await queryRunner.commitTransaction();

      return plainToInstance(SchoolNoticeOutputDto, schoolNotice, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async update(
    id: string,
    dto: SchoolNoticeUpdateDto,
  ): Promise<SchoolNoticeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingNotice = await queryRunner.manager.findOne(SchoolNotice, {
        where: { id },
      });

      if (!existingNotice) {
        const entitySchoolNotice = await this.i18n.t('args.entity.schoolNotice');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchoolNotice } }));
      }

      const school = await queryRunner.manager.findOne(School, {
        where: { id: dto.schoolId },
      });

      if (!school) {
        const entitySchool = await this.i18n.t('args.entity.school');
        throw new NotFoundException(await this.i18n.t('common.invalidId', { args: { entity: entitySchool } }));
      }

      const { additionalDocuments, ...rest } = dto;
      const group = additionalDocuments?.[0] || {};

      const parsedAdditionalDocs = {
        newStudents: (group.newStudents || []).map((doc) => {
          return plainToInstance(AdditionalDocumentDto, doc);
        }),
        transferStudents: (group.transferStudents || []).map((doc) => {
          return plainToInstance(AdditionalDocumentDto, doc);
        }),
      };

      // === DELETE OLD FILES FROM S3 ===
      if (
        dto.attachments &&
        dto.attachments.length &&
        existingNotice.attachments?.length
      ) {
        for (const oldFile of existingNotice.attachments) {
          await this.mediaUploadService.deleteFromS3(oldFile);
        }
      }

      if (
        dto.documentationForms &&
        dto.documentationForms.length &&
        existingNotice.documentationForms?.length
      ) {
        for (const oldFile of existingNotice.documentationForms) {
          await this.mediaUploadService.deleteFromS3(oldFile);
        }
      }

      if (dto.image && dto.image.length && existingNotice.image) {
        for (const oldFile of existingNotice.image) {
          await this.mediaUploadService.deleteFromS3(oldFile);
        }
      }

      const mergedNotice = queryRunner.manager.merge(
        SchoolNotice,
        existingNotice,
        {
          ...rest,
          specialities: rest.specialities
            ? Array.isArray(rest.specialities)
              ? rest.specialities
              : [rest.specialities]
            : [],
          additionalDocuments: parsedAdditionalDocs,
          school,
        },
      );

      await queryRunner.manager.save(mergedNotice);
      await queryRunner.commitTransaction();

      return plainToInstance(SchoolNoticeOutputDto, mergedNotice, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async partialUpdate(
    id: string,
    dto: PartialUpdateSchoolNoticeDto,
    files: {
      attachments?: File[];
      documentationForms?: File[];
      image?: File[];
    },
  ): Promise<SchoolNoticeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const notice = await queryRunner.manager.findOne(SchoolNotice, {
        where: { id },
      });

      const entitySchoolNotice = await this.i18n.t('args.entity.schoolNotice');
      if (!notice) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchoolNotice } }));

      // Apply dynamic field updates
      if (dto.updates) {
        for (const { key, value } of dto.updates) {
          if (key in notice) {
            (notice as any)[key] = value;
          }
        }
      }

      const {
        attachments = [],
        documentationForms = [],
        image = [],
      } = files || {};

      if (Array.isArray(image) && image.length > 0) {
        if (image.length && notice.image) {
          for (const oldFile of notice.image) {
            await this.mediaUploadService.deleteFromS3(oldFile);
          }
        }
        const uploadedImage = await this.uploadFilesToS3(image, 'image');
        notice.image = uploadedImage;
      }

      if (Array.isArray(attachments) && attachments.length > 0) {
        if (attachments.length && notice.attachments) {
          for (const oldFile of notice.attachments) {
            await this.mediaUploadService.deleteFromS3(oldFile);
          }
        }
        const uploadedattachments = await this.uploadFilesToS3(
          attachments,
          'document',
        );
        notice.attachments = uploadedattachments;
      }

      if (Array.isArray(documentationForms) && documentationForms.length > 0) {
        if (documentationForms.length && notice.documentationForms) {
          for (const oldFile of notice.documentationForms) {
            await this.mediaUploadService.deleteFromS3(oldFile);
          }
        }
        const uploadedDocumentationForms = await this.uploadFilesToS3(
          documentationForms,
          'document',
        );
        notice.documentationForms = uploadedDocumentationForms;
      }

      await queryRunner.manager.save(notice);
      await queryRunner.commitTransaction();

      return plainToInstance(SchoolNoticeOutputDto, notice, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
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
        this.mediaUploadService.uploadToS3(file, 'school-notice', label),
      ),
    );

    return uploadedUrls;
  }

  private async uploadSingleFileToS3(
    file: File | undefined,
    label: 'image' | 'document',
  ): Promise<string | undefined> {
    if (!file) return undefined;

    return await this.mediaUploadService.uploadToS3(
      file,
      'school-notice',
      label,
    );
  }

  private async markAsRecentlyViewed(
    userId: string,
    schoolNotice: SchoolNotice,
  ): Promise<void> {
    const { id: noticeId } = schoolNotice;

    const existing = await this.recentlyViewedRepo.findOne({
      where: {
        user: { id: userId },
        noticeId,
        noticeType: ScrapNoticeType.SCHOOL,
      },
    });

    if (existing) {
      // Update timestamp
      await this.recentlyViewedRepo.update(existing.id, {
        viewedAt: new Date(),
        updatedAt: new Date(),
      });
    } else {
      await this.recentlyViewedRepo.save({
        user: { id: userId },
        noticeId,
        noticeType: ScrapNoticeType.SCHOOL,
        schoolNotice,
        scrap: false,
      });
    }
  }

  async remove(id: string): Promise<void> {
    const schoolNotice = await this.repo.findOne({ where: { id } });

    const entitySchoolNotice = await this.i18n.t('args.entity.schoolNotice');
    if (!schoolNotice) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchoolNotice } }));

    if (schoolNotice.attachments?.length) {
      for (const oldFile of schoolNotice.attachments) {
        await this.mediaUploadService.deleteFromS3(oldFile);
      }
    }

    if (schoolNotice.documentationForms?.length) {
      for (const oldFile of schoolNotice.documentationForms) {
        await this.mediaUploadService.deleteFromS3(oldFile);
      }
    }

    // Delete associated images from S3
    if (schoolNotice.image?.length) {
      for (const oldFile of schoolNotice.image) {
        await this.mediaUploadService.deleteFromS3(oldFile);
      }
    }
    await this.repo.remove(schoolNotice);
  }

  async getRegions(): Promise<any> {
    const regions = await this.repo
      .createQueryBuilder('school_notices')
      .select('DISTINCT school_notices.region', 'region')
      .orderBy('school_notices.region', 'ASC')
      .getRawMany();

    return regions.map((r) => r.region).filter(Boolean);
  }
}
