import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Corporate } from '../entities/corporate.entity';
import { ScrapCorporate } from '../../scrap/entities/scrap-corporate.entity';
import { JobNotice } from '../entities/corporate_job_notice.entity';
import { CorporateInputDto } from '../dtos/corporate-input.dto';
import { CorporateUpdateDto } from '../dtos/corporate-update.dto';
import { CorporateOutputDto } from '../dtos/corporate-output.dto';
import { UserBaseInput } from '../../common/dtos/user-base-input.dto';
import { UserBaseOutput } from '../../common/dtos/user-base-output.dto';
import { PartialUpdateCorporateDto } from '../dtos/corporate-partial-update.dto';
import { plainToInstance } from 'class-transformer';
import { MediaUploadService } from '../../media/services/media.services';
import { UserService } from '../../user/services/user.service';
import { I18nService } from 'nestjs-i18n';
import { ROLE } from '../../common/enums/user.enum';
import { SituationEnum } from '../enums/corporate.enums';
import { LoginAttempt } from '../../user/entities/login_attempt.entity';
import { CorporateQueryDto } from '../dtos/corporate-query.dto';

@Injectable()
export class CorporateService {
  constructor(
    @InjectRepository(Corporate) private readonly repo: Repository<Corporate>,

    @InjectRepository(JobNotice)
    private readonly jobRepo: Repository<JobNotice>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(ScrapCorporate)
    private readonly scrapCorporateRepo: Repository<ScrapCorporate>,

    private readonly i18n: I18nService,
    private readonly dataSource: DataSource,
    private readonly mediaUploadService: MediaUploadService,
    private readonly userService: UserService,
  ) {}

  async findAll(filters: CorporateQueryDto, userId?: string): Promise<CorporateOutputDto[]> {

    const query = await this.repo
      .createQueryBuilder('corporate');
    if (filters.search) {
      query.andWhere(
        `(
            corporate.name ILIKE :search 
            OR corporate.name_en ILIKE :search 
            OR corporate.name_vi ILIKE :search 
          )`,
        {
          search: `%${filters.search}%`,
        },
      );
    }

    const corporates = await query.getMany();

    let scrappedCorporateIds: Set<string> = new Set();

    if (userId) {
      const scraps = await this.scrapCorporateRepo.find({
        where: { user: { id: userId } },
        relations: ['corporate'],
      });

      scrappedCorporateIds = new Set(scraps.map((s) => s.corporate.id));
    }

    return corporates.map((corp) => {
      const output = plainToInstance(CorporateOutputDto, corp, {
        excludeExtraneousValues: true,
      });

      // Dynamically attach the `scrapped` flag
      return {
        ...output,
        scrap: scrappedCorporateIds.has(corp.id),
      };
    });
  }

  async findOne(id: string): Promise<CorporateOutputDto> {
    try {
      const corporate = await this.repo.findOne({
        where: { id },
        relations: ['subscriber', 'subscriber.profile'],
      });
      const entityCorporate = await this.i18n.t('args.entity.corporate');
      if (!corporate) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityCorporate } }));

      let lastSuccessfulLogin: Date | null = null;

      if (corporate.subscriber) {
        const login = await this.dataSource
          .getRepository(LoginAttempt)
          .findOne({
            where: { user: { id: corporate.subscriber.id }, attemptCount: 0 },
            order: { lastAttemptAt: 'DESC' },
          });
        lastSuccessfulLogin = login?.lastAttemptAt ?? null;
      }

      return plainToInstance(
        CorporateOutputDto,
        {
          ...corporate,
          subscriber: corporate.subscriber
            ? {
                ...corporate.subscriber,
                lastSuccessfulLogin,
              }
            : null,
        },
        {
          excludeExtraneousValues: true,
        },
      );
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async countCorporateNoticeByStatus(
    corporateId: string,
  ): Promise<Record<SituationEnum, number>> {
    const qb = this.jobRepo
      .createQueryBuilder('job_notices')
      .select('job_notices.situation', 'situation')
      .addSelect('COUNT(*)', 'count')
      .leftJoin('job_notices.corporate', 'corporate')
      .where('corporate.id = :corporateId', { corporateId })
      .groupBy('job_notices.situation');

    const results = await qb.getRawMany();

    // Initialize all status counts with 0
    const counts: Record<SituationEnum, number> = {
      [SituationEnum.ACCEPTING]: 0,
      [SituationEnum.DEADLINE]: 0,
      [SituationEnum.EXPECTED]: 0,
    };

    // Fill with actual counts
    results.forEach((result) => {
      counts[result.situation] = parseInt(result.count, 10);
    });

    return counts;
  }

  async create(
    dto: CorporateInputDto,
    files: {
      images?: File[];
    },
    userId: string,
  ): Promise<CorporateOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { ...corporateData } = dto;

      const userInput = plainToInstance(UserBaseInput, dto);

      // ✅ Create corporate admin user
      const createdUser = await this.userService.createMember(
        userInput,
        queryRunner.manager,
        [ROLE.COMPANY],
      );

      let imageUrls: string[] = [];

      if (files && Array.isArray(files.images) && files.images.length > 0) {
        imageUrls = await Promise.all(
          files.images.map((img) =>
            this.mediaUploadService.uploadToS3(img, 'corporate', 'image'),
          ),
        );
      }

      const corporate = queryRunner.manager.create(Corporate, {
        ...corporateData,
        subscriber: createdUser,
        images: imageUrls,
      });

      await queryRunner.manager.save(corporate);

      await queryRunner.commitTransaction();

      return plainToInstance(
        CorporateOutputDto,
        {
          ...corporate,
          user: plainToInstance(UserBaseOutput, createdUser),
        },
        {
          excludeExtraneousValues: true,
        },
      );
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async update(
    id: string,
    userId: string,
    dto: CorporateUpdateDto,
  ): Promise<CorporateOutputDto> {
    const { ...corporateData } = dto;
    const userInput = plainToInstance(UserBaseInput, dto);
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const corporate = await queryRunner.manager.findOne(Corporate, {
        where: { id },
        relations: ['subscriber'],
      });

      if (!corporate) {
        const entityCorporate = await this.i18n.t('args.entity.corporate');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityCorporate } }));
      }

      // ✅ Update subscriber (user) data if provided
      if (userInput && corporate.subscriber) {
        const updatedSubscriber = await this.userService.updateMember(
          dto.userId,
          userInput,
          queryRunner.manager,
          [ROLE.COMPANY],
        );
        corporate.subscriber = updatedSubscriber;
      }

      // if (corporate.createdBy?.id !== userId) {
      //   throw new ForbiddenException(
      //     'You are not authorized to update this notice',
      //   );
      // }

      if (Array.isArray(dto.images) && dto.images.length > 0) {
        for (const oldFile of corporate.images) {
          await this.mediaUploadService.deleteFromS3(oldFile);
        }
      }

      const updatedCorporate = queryRunner.manager.merge(Corporate, corporate, {
        ...corporateData,
      });

      await queryRunner.manager.save(updatedCorporate);

      await queryRunner.commitTransaction();

      return plainToInstance(CorporateOutputDto, updatedCorporate, {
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
    dto: PartialUpdateCorporateDto,
    files: {
      images?: File[];
    },
  ): Promise<CorporateOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const corporate = await queryRunner.manager.findOne(Corporate, {
        where: { id },
      });

      if (!corporate) {
        const entityCorporate = await this.i18n.t('args.entity.corporate');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityCorporate } }));
      }

      // 1. Map updates into object
      if (dto.updates) {
        for (const { key, value } of dto.updates) {
          if (key in corporate) {
            (corporate as any)[key] = value;
          }
        }
      }

      // Replace images only if new ones are sent
      if (files && Array.isArray(files.images) && files.images.length > 0) {
        // Delete old images from S3
        for (const oldFile of corporate.images) {
          await this.mediaUploadService.deleteFromS3(oldFile);
        }

        // Upload new ones
        corporate.images = await Promise.all(
          files.images.map((img) =>
            this.mediaUploadService.uploadToS3(img, 'corporate', 'image'),
          ),
        );
      }

      await queryRunner.manager.save(corporate);
      await queryRunner.commitTransaction();

      return plainToInstance(CorporateOutputDto, corporate, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const corporate = await queryRunner.manager.findOne(this.repo.target, {
        where: { id },
      });

      if (!corporate) {
        const entityCorporate = await this.i18n.t('args.entity.corporate');
        throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityCorporate } }));
      }

      // Step 1: Get all job notices under this corporate
      const jobNotices = await queryRunner.manager.find(this.jobRepo.target, {
        where: { corporate: { id } },
      });

      // Step 2: Delete all job attachments/images from S3
      for (const job of jobNotices) {
        for (const file of job.attachments ?? []) {
          await this.mediaUploadService.deleteFromS3(file);
        }
        for (const file of job.documentationForms ?? []) {
          await this.mediaUploadService.deleteFromS3(file);
        }
        for (const image of job.image ?? []) {
          await this.mediaUploadService.deleteFromS3(image);
        }
      }

      // Step 3: Delete corporate image(s) from S3
      for (const image of corporate.images ?? []) {
        await this.mediaUploadService.deleteFromS3(image);
      }

      // Step 4: Delete related job notices
      await queryRunner.manager.delete(this.jobRepo.target, {
        corporate: { id },
      });

      // Step 5: Delete corporate entity
      await queryRunner.manager.remove(this.repo.target, corporate);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getRegions(): Promise<any> {
    const regions = await this.repo
      .createQueryBuilder('corporate')
      .select('DISTINCT corporate.region', 'region')
      .orderBy('corporate.region', 'ASC')
      .getRawMany();

    return regions.map(r => r.region).filter(Boolean);
  }
}
