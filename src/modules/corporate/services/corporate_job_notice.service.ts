import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, DataSource, Repository } from 'typeorm';
import { Corporate } from '../entities/corporate.entity';
import { JobNotice } from '../entities/corporate_job_notice.entity';
import { ScrapNotice } from '../../scrap/entities/scrap-notice.entity';
import { RecentlyViewedNotice } from '../../scrap/entities/recently-viewed-notice.entity';
import { CorporateNoticeInputDto } from '../dtos/corporate-notice-input.dto';
import { CorporateNoticeUpdateDto } from '../dtos/corporate-notice-update.dto';
import { CorporateNoticeOutputDto } from '../dtos/corporate-notice-output.dto';
import { CorporateNoticeQueryDto } from '../dtos/corporate-notice-query.dto';
import { AdminCorporateNoticeQueryDto } from '../../user/dtos/common-query.dto';
import { PartialUpdateCorporateNoticeDto } from '../dtos/corporate-partial-update.dto';
import { plainToInstance } from 'class-transformer';
import { MediaUploadService } from '../../media/services/media.services';
import { I18nService } from 'nestjs-i18n';
import {
  PersonalHistory,
  GraduationCategory,
  Occupation,
  JobNoticeTypeEnum,
  ExposeEnum,
  SituationEnum,
} from '../enums/corporate.enums';
import { ScrapNoticeType } from '../../scrap/enums/scrap.enums';
import { subDays, startOfDay, endOfDay } from 'date-fns';
import { School } from '../../school/entities/school.entity';
import { User } from '../../user/entities/user.entity';
import { MajorRegion, getRegionPrefixes } from '../../common/enums/user.enum';

@Injectable()
export class CorporateNoticeService {
  constructor(
    @InjectRepository(JobNotice)
    private readonly repo: Repository<JobNotice>,

    @InjectRepository(Corporate)
    private readonly corporateRepo: Repository<Corporate>,

    @InjectRepository(School)
    private readonly schoolRepo: Repository<School>,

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
    filters: CorporateNoticeQueryDto,
    userId?: string,
  ): Promise<[CorporateNoticeOutputDto[], number]> {
    try {
      const qb = this.repo
        .createQueryBuilder('job_notices')
        .leftJoinAndSelect('job_notices.corporate', 'corporates')
        .leftJoinAndSelect('job_notices.applications', 'applications')
        .where('job_notices.deadlineEnd >= :now', { now: new Date() })
        .andWhere('job_notices.situation != :situation', {
          situation: SituationEnum.DEADLINE,
        })
        .andWhere('job_notices.expose = :expose', { expose: ExposeEnum.EXPOSE })
        .orderBy(`job_notices.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      if (filters.region?.length) {
        // Get prefixes for each selected region
        const regionPrefixes = filters.region
          .flatMap((major) => getRegionPrefixes(major as MajorRegion))
          .filter(Boolean);

        if (regionPrefixes.length > 0) {
          // Build prefix OR condition for job notices (using 'job_notices' alias)
          const jobPrefixConditions = regionPrefixes
            .map((prefix, idx) => `job_notices.region LIKE :prefix${idx}`)
            .join(' OR ');

          const prefixParams = {};
          regionPrefixes.forEach((prefix, idx) => {
            prefixParams[`prefix${idx}`] = `${prefix}%`;
          });

          qb.andWhere(`(${jobPrefixConditions})`, prefixParams);
        }
      }

      if (filters.personal_history) {
        const enumValues = Object.values(PersonalHistory) as PersonalHistory[];

        // Converts a PersonalHistory string into its ordinal index
        const toEnumIndex = (val: PersonalHistory): number =>
          enumValues.indexOf(val) + 1;

        // Generates CASE expression for DB columns only
        const enumIndexCase = (col: string): string => `
          CASE
            ${enumValues
              .map((val, idx) => `WHEN ${col} = '${val}' THEN ${idx + 1}`)
              .join('\n    ')}
            ELSE NULL
          END
        `;
        const filter = filters.personal_history.trim();
        const [filterStart, filterEnd] = filter.includes('-')
          ? filter.split('-').map((s) => s.trim() as PersonalHistory)
          : [
              filter.trim() as PersonalHistory,
              filter.trim() as PersonalHistory,
            ];

        // Precompute filter indexes in TS (no CASE on params)
        const filterStartIdx = toEnumIndex(filterStart);
        const filterEndIdx = toEnumIndex(filterEnd);

        qb.andWhere(
          `
          (
            -- Exact match
            job_notices.personalHistory = :filter

            -- DB single value vs filter range
            OR (
              position('-' in job_notices.personalHistory) = 0
              AND ${enumIndexCase('job_notices.personalHistory')}
                    BETWEEN :filterStartIdx AND :filterEndIdx
            )

            -- DB range overlaps filter range (overlap logic)
            OR (
              position('-' in job_notices.personalHistory) > 0
              AND ${enumIndexCase("btrim(split_part(job_notices.personalHistory, '-', 1))")}
                    <= :filterEndIdx
              AND ${enumIndexCase("btrim(split_part(job_notices.personalHistory, '-', 2))")}
                    >= :filterStartIdx
            )
          )
          `,
          { filter, filterStartIdx, filterEndIdx },
        );
      }

      if (filters.education?.length) {
        const educationValues = filters.education.map(
          (key) => GraduationCategory[key as keyof typeof GraduationCategory],
        );
        qb.andWhere('job_notices.education IN (:...educations)', {
          educations: educationValues,
        });
      }

      if (filters.occupation?.length) {
        const occupationValues = filters.occupation.map(
          (key) => Occupation[key as keyof typeof Occupation],
        );
        qb.andWhere('job_notices.occupation && ARRAY[:...occupation]::text[]', {
          occupation: occupationValues,
        });
      }

      const [rawNotices, total] = await qb.getManyAndCount();

      const notices = plainToInstance(CorporateNoticeOutputDto, rawNotices, {
        excludeExtraneousValues: true,
      });

      // 🌟 If userId is provided, mark scrap flags
      if (userId) {
        const scrapped = await this.scrapNoticeRepo.find({
          where: {
            user: { id: userId },
            noticeType: ScrapNoticeType.CORPORATE,
          },
          select: ['noticeId'],
        });

        const scrappedNoticeIds = new Set(scrapped.map((s) => s.noticeId));

        for (const notice of notices) {
          notice['scrap'] = scrappedNoticeIds.has(notice.id); // Inject `scrap: true/false`
        }
      }

      return [notices, total];
    } catch (error) {
      console.error('Error in findAll:', error);
      throw error;
    }
  }

  async findAllCorporateNotices(
    page = 1,
    limit = 10,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
    filters: AdminCorporateNoticeQueryDto,
  ): Promise<[CorporateNoticeOutputDto[], number]> {
    try {
      const { status, exposure, start_date, end_date, dateRange, search } =
        filters;
      const qb = this.repo
        .createQueryBuilder('job_notices')
        .leftJoinAndSelect('job_notices.corporate', 'corporates')
        .leftJoinAndSelect('job_notices.school', 'schools')
        .leftJoinAndSelect('job_notices.applications', 'applications')
        .orderBy(`job_notices.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      if (status?.length) {
        qb.andWhere('job_notices.situation IN (:...status)', { status });
      }

      if (exposure?.length) {
        qb.andWhere('job_notices.expose IN (:...exposure)', { exposure });
      }

      if (search) {
        qb.andWhere(
          `(
            job_notices.title ILIKE :search
            OR job_notices.title_en ILIKE :search
            OR job_notices.title_vi ILIKE :search
            OR corporates.name ILIKE :search
            OR corporates.name_en ILIKE :search
            OR corporates.name_vi ILIKE :search
            OR schools.name ILIKE :search
            OR schools.name_en ILIKE :search
            OR schools.name_vi ILIKE :search
          )`,
          {
            search: `%${search}%`,
          },
        );
      }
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

      if (startDate && endDate) {
        qb.andWhere('job_notices.deadlineEnd BETWEEN :startDate AND :endDate', {
          startDate,
          endDate,
        });
      } else if (startDate) {
        qb.andWhere('job_notices.deadlineEnd >= :startDate', { startDate });
      } else if (endDate) {
        qb.andWhere('job_notices.deadlineEnd <= :endDate', { endDate });
      }

      const [rawNotices, total] = await qb.getManyAndCount();

      const notices = plainToInstance(CorporateNoticeOutputDto, rawNotices, {
        excludeExtraneousValues: true,
      });

      return [notices, total];
    } catch (error) {
      console.error('Error in findAllCorporateNotices:', error);
      throw error;
    }
  }

  async findOne(
    id: string,
    userId?: string,
  ): Promise<CorporateNoticeOutputDto> {
    try {
      const job_notice = await this.repo.findOne({
        where: { id },
        relations: ['corporate', 'applications'],
      });
      const entityNotice = await this.i18n.t('args.entity.corporateJobNotice');
      if (!job_notice) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityNotice } }));

      // Increment viewCount
      await this.repo.increment({ id }, 'viewCount', 1);

      // Create/update recently viewed if user exists
      if (userId) {
        await this.markAsRecentlyViewed(userId, job_notice);
      }

      return plainToInstance(CorporateNoticeOutputDto, job_notice);
    } catch (error) {
      console.error('Error in findOne:', error);
      throw error;
    }
  }

  async findByCorporateId(
    corporateId: string,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
    userId?: string,
  ): Promise<[CorporateNoticeOutputDto[], number]> {
    try {
      const [notices, total] = await this.repo.findAndCount({
        where: { corporate: { id: corporateId } },
        relations: ['corporate'],
        order: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      });

      // 🌟 If userId is provided, mark scrap flags
      if (userId) {
        const scrapped = await this.scrapNoticeRepo.find({
          where: {
            user: { id: userId },
            noticeType: ScrapNoticeType.CORPORATE,
          },
          select: ['noticeId'],
        });

        const scrappedNoticeIds = new Set(scrapped.map((s) => s.noticeId));

        for (const notice of notices) {
          notice['scrap'] = scrappedNoticeIds.has(notice.id); // Inject `scrap: true/false`
        }
      }

      const output = notices.map((notice) =>
        plainToInstance(CorporateNoticeOutputDto, notice),
      );

      return [output, total];
    } catch (error) {
      console.error('Error in findByCorporateId:', error);
      throw error;
    }
  }

  async create(
    dto: CorporateNoticeInputDto,
    files: {
      attachments?: File[];
      documentationForms?: File[];
      image: File[];
    },
    userId: string,
  ): Promise<CorporateNoticeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let organization: Corporate | School | null = null;

      if (dto.type == JobNoticeTypeEnum.SCHOOL) {
        organization = await queryRunner.manager.findOne(School, {
          where: { id: dto.corporateId },
        });
      } else {
        organization = await queryRunner.manager.findOne(Corporate, {
          where: { id: dto.corporateId },
        });
      }

      if (!organization) {
        throw new NotFoundException(await this.i18n.t('common.invalidOrganization'));
      }

      const createdByUser = await queryRunner.manager.findOne(User, {
        where: { id: userId },
      });

      if (!createdByUser) {
        throw new NotFoundException(await this.i18n.t('common.invalidUser'));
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

      const jobNoticeData: Partial<JobNotice> = {
        ...dto,
        deadlineStart: dto.deadlineStart
          ? new Date(dto.deadlineStart)
          : undefined,
        deadlineEnd: dto.deadlineEnd ? new Date(dto.deadlineEnd) : undefined,
        attachments: uploadedAttachments,
        documentationForms: uploadedDocumentationForms,
        image: uploadedImage,
        createdBy: createdByUser,
      };

      if (dto.type === JobNoticeTypeEnum.SCHOOL) {
        jobNoticeData.school = organization as School;
      } else {
        jobNoticeData.corporate = organization as Corporate;
      }

      await queryRunner.manager.save(JobNotice, jobNoticeData);
      await queryRunner.commitTransaction();

      return plainToInstance(CorporateNoticeOutputDto, jobNoticeData, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      console.log('error:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async update(
    id: string,
    dto: CorporateNoticeUpdateDto,
  ): Promise<CorporateNoticeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingNotice = await queryRunner.manager.findOne(JobNotice, {
        where: { id },
      });

      if (!existingNotice) {
        const entityNotice = await this.i18n.t('args.entity.corporateJobNotice');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityNotice } }));
      }

      const corporate = await queryRunner.manager.findOne(Corporate, {
        where: { id: dto.corporateId },
      });

      if (!corporate) {
        const entityCorporate = await this.i18n.t('args.entity.corporate');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityCorporate } }));
      }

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

      if (dto.image && dto.image.length && existingNotice.image?.length) {
        for (const oldFile of existingNotice.image) {
          await this.mediaUploadService.deleteFromS3(oldFile);
        }
      }

      const mergedNotice = queryRunner.manager.merge(
        JobNotice,
        existingNotice,
        {
          ...dto,
          corporate,
        },
      );

      await queryRunner.manager.save(mergedNotice);
      await queryRunner.commitTransaction();

      return plainToInstance(CorporateNoticeOutputDto, mergedNotice, {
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
    dto: PartialUpdateCorporateNoticeDto,
    files: {
      attachments?: File[];
      documentationForms?: File[];
      image?: File[];
    },
  ): Promise<CorporateNoticeOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingNotice = await queryRunner.manager.findOne(JobNotice, {
        where: { id },
      });

      if (!existingNotice) {
        const entityNotice = await this.i18n.t('args.entity.corporateJobNotice');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityNotice } }));
      }

      // 1. Map updates into object
      if (dto.updates) {
        for (const { key, value } of dto.updates) {
          if (key in existingNotice) {
            (existingNotice as any)[key] = value;
          }
        }
      }

      // 2. Handle new file uploads and delete old ones
      const {
        attachments = [],
        documentationForms = [],
        image = [],
      } = files || {};

      if (attachments.length) {
        if (existingNotice.attachments?.length) {
          for (const oldFile of existingNotice.attachments) {
            await this.mediaUploadService.deleteFromS3(oldFile);
          }
        }
        existingNotice.attachments = await this.uploadFilesToS3(
          attachments,
          'document',
        );
      }

      if (documentationForms.length) {
        if (existingNotice.documentationForms?.length) {
          for (const oldFile of existingNotice.documentationForms) {
            await this.mediaUploadService.deleteFromS3(oldFile);
          }
        }
        existingNotice.documentationForms = await this.uploadFilesToS3(
          documentationForms,
          'document',
        );
      }

      if (image.length) {
        if (existingNotice.image?.length) {
          for (const oldFile of existingNotice.image) {
            await this.mediaUploadService.deleteFromS3(oldFile);
          }
        }
        existingNotice.image = await this.uploadFilesToS3(image, 'image');
      }
      await queryRunner.manager.save(existingNotice);
      await queryRunner.commitTransaction();

      return plainToInstance(CorporateNoticeOutputDto, existingNotice, {
        excludeExtraneousValues: true,
      });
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
        this.mediaUploadService.uploadToS3(file, 'corporate-notice', label),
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
      'corporate-notice',
      label,
    );
  }

  private async markAsRecentlyViewed(
    userId: string,
    jobNotice: JobNotice,
  ): Promise<void> {
    const { id: noticeId } = jobNotice;

    const existing = await this.recentlyViewedRepo.findOne({
      where: {
        user: { id: userId },
        noticeId,
        noticeType: ScrapNoticeType.CORPORATE,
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
        noticeType: ScrapNoticeType.CORPORATE,
        corporateNotice: jobNotice,
        scrap: false,
      });
    }
  }

  async remove(id: string): Promise<void> {
    const corporate = await this.repo.findOne({ where: { id } });
    if (!corporate) throw new NotFoundException('Corporate not found');

    if (corporate.attachments?.length) {
      for (const oldFile of corporate.attachments) {
        await this.mediaUploadService.deleteFromS3(oldFile);
      }
    }

    if (corporate.documentationForms?.length) {
      for (const oldFile of corporate.documentationForms) {
        await this.mediaUploadService.deleteFromS3(oldFile);
      }
    }

    if (corporate.image?.length) {
      for (const oldFile of corporate.image) {
        await this.mediaUploadService.deleteFromS3(oldFile);
      }
    }
    await this.repo.remove(corporate);
  }

  async getRegions(): Promise<any> {
    const regions = await this.repo
      .createQueryBuilder('job_notices')
      .select('DISTINCT job_notices.region', 'region')
      .orderBy('job_notices.region', 'ASC')
      .getRawMany();

    return regions.map((r) => r.region).filter(Boolean);
  }
}
