import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { School } from '../entities/school.entity';
import { ScrapSchool } from '../../scrap/entities/scrap-school.entity';
import { SchoolNotice } from '../entities/school_notice.entity';
import { SchoolImage } from '../entities/school_image.entity';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';
import { SchoolInputDto } from '../dtos/school-input.dto';
import { SchoolUpdateDto } from '../dtos/school-update.dto';
import { SchoolOutputDto } from '../dtos/school-output.dto';
import { UserBaseInput } from '../../common/dtos/user-base-input.dto';
import { UserBaseOutput } from '../../common/dtos/user-base-output.dto';
import { plainToInstance } from 'class-transformer';
import { MediaUploadService } from '../../media/services/media.services';
import { UserService } from '../../user/services/user.service';
import { I18nService } from 'nestjs-i18n';
import { PartialUpdateSchoolDto } from '../dtos/school-notice-partial-update.dto';
import { SchoolQueryDto } from '../dtos/school-query.dto';
import { ROLE } from '../../common/enums/user.enum';
import { SituationEnum } from '../enums/school.enums';
import { LoginAttempt } from '../../user/entities/login_attempt.entity';

@Injectable()
export class SchoolService {
  constructor(
    @InjectRepository(School) private readonly repo: Repository<School>,
    @InjectRepository(SchoolNotice)
    private readonly noticeRepo: Repository<SchoolNotice>,

    @InjectRepository(JobNotice)
    private readonly jobNoticerepo: Repository<JobNotice>,

    @InjectRepository(SchoolImage)
    private readonly imageRepo: Repository<SchoolImage>,
    @InjectRepository(ScrapSchool)
    private readonly scrapSchoolRepo: Repository<ScrapSchool>,

    private readonly i18n: I18nService,
    private readonly dataSource: DataSource,
    private readonly mediaUploadService: MediaUploadService,
    private readonly userService: UserService,
  ) {}

  async findAll(
    filters: SchoolQueryDto,
    userId?: string,
  ): Promise<SchoolOutputDto[]> {
    try {
      const query = this.repo
        .createQueryBuilder('school')
        .leftJoinAndSelect('school.images', 'images');

      if (filters.search) {
        query.andWhere(
          `(
            school.name ILIKE :search 
            OR school.name_en ILIKE :search 
            OR school.name_vi ILIKE :search 
            OR school.phoneNumber ILIKE :search
            OR school.region ILIKE :search
            OR school.address ILIKE :search
            OR school.street ILIKE :search
            OR school.websiteUrl ILIKE :search
          )`,
          {
            search: `%${filters.search}%`,
          },
        );
      }

      const schools = await query.getMany();

      let scrappedSchoolIds: Set<string> = new Set();

      if (userId) {
        const scraps = await this.scrapSchoolRepo.find({
          where: { user: { id: userId } },
          relations: ['school'],
        });

        scrappedSchoolIds = new Set(scraps.map((s) => s.school.id));
      }

      return schools.map((school) => {
        const output = plainToInstance(SchoolOutputDto, school, {
          excludeExtraneousValues: true,
        });

        // Dynamically attach the `scrapped` flag
        return {
          ...output,
          scrap: scrappedSchoolIds.has(school.id),
        };
      });
    } catch (error) {
      console.log('error: ', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<SchoolOutputDto> {
    const school = await this.repo.findOne({
      where: { id },
      relations: ['images', 'subscriber', 'subscriber.profile'],
    });
    const entitySchool = await this.i18n.t('args.entity.school');
    if (!school) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchool } }));

    let lastSuccessfulLogin: Date | null = null;
    if (school.subscriber) {
      const login = await this.dataSource.getRepository(LoginAttempt).findOne({
        where: { user: { id: school.subscriber.id }, attemptCount: 0 },
        order: { lastAttemptAt: 'DESC' },
      });
      lastSuccessfulLogin = login?.lastAttemptAt ?? null;
    }

    return plainToInstance(
      SchoolOutputDto,
      {
        ...school,
        subscriber: school.subscriber
          ? {
              ...school.subscriber,
              lastSuccessfulLogin,
            }
          : null,
      },
      {
        excludeExtraneousValues: true,
      },
    );
  }

  async findOneEntity(id: string): Promise<School> {
    const school = await this.repo.findOne({
      where: { id },
    });
    const entitySchool = await this.i18n.t('args.entity.school')
    if (!school) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchool } }));
    return school;
  }

  async countSchoolNoticeByStatus(
    schoolId: string,
  ): Promise<Record<SituationEnum, number>> {
    const counts: Record<SituationEnum, number> = {
      [SituationEnum.ACCEPTING]: 0,
      [SituationEnum.DEADLINE]: 0,
      [SituationEnum.EXPECTED]: 0,
    };

    // Query school-specific notices
    const schoolNotices = await this.noticeRepo
      .createQueryBuilder('notice')
      .select('notice.situation', 'situation')
      .addSelect('COUNT(*)', 'count')
      .leftJoin('notice.school', 'school')
      .where('school.id = :schoolId', { schoolId })
      .groupBy('notice.situation')
      .getRawMany();

    schoolNotices.forEach((result) => {
      counts[result.situation] += parseInt(result.count, 10);
    });
    return counts;
  }

  async countSchoolJobNoticeByStatus(
    schoolId: string,
  ): Promise<Record<SituationEnum, number>> {
    const counts: Record<SituationEnum, number> = {
      [SituationEnum.ACCEPTING]: 0,
      [SituationEnum.DEADLINE]: 0,
      [SituationEnum.EXPECTED]: 0,
    };

    // Query job_notices that belong to a school
    const jobNotices = await this.jobNoticerepo
      .createQueryBuilder('job_notices')
      .select('job_notices.situation', 'situation')
      .addSelect('COUNT(*)', 'count')
      .where('job_notices.schoolId = :schoolId', { schoolId })
      .andWhere('job_notices.type = :type', { type: 'school' })
      .groupBy('job_notices.situation')
      .getRawMany();

    jobNotices.forEach((result) => {
      counts[result.situation] += parseInt(result.count, 10);
    });
    return counts;
  }

  async create(
    dto: SchoolInputDto,
    files: {
      images?: File[];
    },
    userId: string,
  ): Promise<SchoolOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { ...schoolData } = dto;

      const userInput = plainToInstance(UserBaseInput, dto);

      // ✅ Create school admin user
      const createdUser = await this.userService.createMember(
        userInput,
        queryRunner.manager,
        [ROLE.SCHOOL],
      );

      const school = queryRunner.manager.create(School, {
        ...schoolData,
        subscriber: createdUser,
      });
      await queryRunner.manager.save(school);

      let imageEntities: SchoolImage[] = [];

      if (files && Array.isArray(files.images) && files.images.length > 0) {
        imageEntities = await Promise.all(
          files.images.map(async (img) => {
            const fileUrl = await this.mediaUploadService.uploadToS3(
              img,
              'school',
              'image',
            );
            return queryRunner.manager.create(SchoolImage, {
              ...img,
              school,
              imageUrl: fileUrl,
            });
          }),
        );

        await queryRunner.manager.save(SchoolImage, imageEntities);
      }

      await queryRunner.commitTransaction();
      return plainToInstance(
        SchoolOutputDto,
        {
          ...school,
          images: imageEntities,
          user: plainToInstance(UserBaseOutput, createdUser),
        },
        {
          excludeExtraneousValues: true,
        },
      );
    } catch (error) {
      console.log('error: ', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async schoolExists(school_name: string): Promise<boolean> {
    const school = await this.repo.findOne({ where: { name: school_name } });
    return !!school;
  }

  async update(id: string, dto: SchoolUpdateDto): Promise<SchoolOutputDto> {
    const { images, ...schoolData } = dto;
    const userInput = plainToInstance(UserBaseInput, dto);

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const school = await queryRunner.manager.findOne(School, {
        where: { id },
        relations: ['subscriber'],
      });

      const entitySchool = await this.i18n.t('args.entity.school');
      if (!school) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchool } }));

      // ✅ Update subscriber (user) data if provided
      if (userInput && school.subscriber) {
        const updatedSubscriber = await this.userService.updateMember(
          dto.userId,
          userInput,
          queryRunner.manager,
          [ROLE.SCHOOL],
        );
        school.subscriber = updatedSubscriber;
      }

      queryRunner.manager.merge(School, school, schoolData);
      await queryRunner.manager.save(School, school);

      let imageEntities: SchoolImage[] = [];

      if (Array.isArray(images) && images.length > 0) {
        const existingImages = await queryRunner.manager.find(SchoolImage, {
          where: { school: { id } },
        });

        for (const image of existingImages) {
          if (image.imageUrl) {
            await this.mediaUploadService.deleteFromS3(image.imageUrl);
          }
        }

        await queryRunner.manager.delete(SchoolImage, { school: { id } });

        // Save new images
        imageEntities = await Promise.all(
          images.map(async (imgUrl) => {
            return queryRunner.manager.create(SchoolImage, {
              school,
              imageUrl: imgUrl,
            });
          }),
        );

        await queryRunner.manager.save(SchoolImage, imageEntities);
      }

      await queryRunner.commitTransaction();
      return plainToInstance(
        SchoolOutputDto,
        {
          ...school,
          images: imageEntities,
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

  async partialUpdate(
    id: string,
    dto: PartialUpdateSchoolDto,
    files: {
      images?: File[];
    },
  ): Promise<SchoolOutputDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const school = await queryRunner.manager.findOne(School, {
        where: { id },
      });

      const entitySchool = await this.i18n.t('args.entity.school');
      if (!school) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchool } }));

      // Handle dynamic updates
      if (dto.updates && Array.isArray(dto.updates)) {
        for (const { key, value } of dto.updates) {
          if (key in school) {
            (school as any)[key] = value;
          }
        }
      }

      // Save updated school (before uploading new images)
      await queryRunner.manager.save(school);

      const { images = [] } = files || {};

      let imageEntities: SchoolImage[] = [];

      // Handle image replacement
      if (Array.isArray(images) && images.length > 0) {
        // Delete old images from S3
        const existingImages = await queryRunner.manager.find(SchoolImage, {
          where: { school: { id } },
        });

        for (const image of existingImages) {
          if (image.imageUrl) {
            await this.mediaUploadService.deleteFromS3(image.imageUrl);
          }
        }

        // Delete old image records
        await queryRunner.manager.delete(SchoolImage, { school: { id } });

        // Upload new images and save
        imageEntities = await Promise.all(
          images.map(async (img) => {
            const imageUrl = await this.mediaUploadService.uploadToS3(
              img,
              'school',
              'image',
            );

            return queryRunner.manager.create(SchoolImage, {
              imageUrl,
              school,
            });
          }),
        );

        await queryRunner.manager.save(SchoolImage, imageEntities);
      }

      await queryRunner.commitTransaction();

      return plainToInstance(
        SchoolOutputDto,
        {
          ...school,
          images: imageEntities.length ? imageEntities : school.images,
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

  async remove(id: string): Promise<void> {
    const school = await this.repo.findOne({
      where: { id },
      relations: ['images'],
    });

    if (!school) {
      const entitySchool = await this.i18n.t('args.entity.school');
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchool } }));
    }

    // Delete associated images from S3
    for (const image of school.images ?? []) {
      if (image.imageUrl) {
        await this.mediaUploadService.deleteFromS3(image.imageUrl);
      }
    }

    await this.repo.remove(school);
  }

  async getRegions(): Promise<any> {
    const regions = await this.repo
      .createQueryBuilder('school')
      .select('DISTINCT school.region', 'region')
      .orderBy('school.region', 'ASC')
      .getRawMany();

    return regions.map(r => r.region).filter(Boolean);
  }
}
