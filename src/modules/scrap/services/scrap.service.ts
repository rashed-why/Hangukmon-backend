import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ScrapSchool } from '../entities/scrap-school.entity';
import { Corporate } from '../../corporate/entities/corporate.entity';
import { ScrapNotice } from '../entities/scrap-notice.entity';
import { ScrapCorporate } from '../entities/scrap-corporate.entity';
import {
  ScrapOutputDto,
  ScrapGroupedOutputDto,
} from '../dtos/scrap-output.dto';
import { plainToInstance } from 'class-transformer';
import { I18nService } from 'nestjs-i18n';
import { School } from '../../school/entities/school.entity';
import { SchoolNotice } from '../../school/entities/school_notice.entity';
import { JobNotice } from '../../corporate/entities/corporate_job_notice.entity';
import { RecentlyViewedNotice } from '../../scrap/entities/recently-viewed-notice.entity';
import { User } from '../../user/entities/user.entity';
import { ScrapNoticeType } from '../enums/scrap.enums';

@Injectable()
export class ScrapService {
  constructor(
    @InjectRepository(ScrapSchool)
    private readonly scrapSchoolRepo: Repository<ScrapSchool>,

    @InjectRepository(ScrapCorporate)
    private readonly scrapCorporateRepo: Repository<ScrapCorporate>,

    @InjectRepository(ScrapNotice)
    private readonly scrapNoticeRepo: Repository<ScrapNotice>,

    @InjectRepository(School)
    private readonly schoolRepo: Repository<School>,

    @InjectRepository(Corporate)
    private readonly corporateRepo: Repository<Corporate>,

    @InjectRepository(SchoolNotice)
    private readonly noticeRepo: Repository<SchoolNotice>,

    @InjectRepository(JobNotice)
    private readonly jobNoticeRepo: Repository<JobNotice>,

    @InjectRepository(RecentlyViewedNotice)
    private readonly recentlyViewedRepo: Repository<RecentlyViewedNotice>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    private readonly i18n: I18nService,
  ) {}

  // ─── Fetch All ───────────────────────────────────────────────────
  async findAll(userId: string): Promise<ScrapGroupedOutputDto> {
    const [schoolScraps, noticeScraps, corporateScraps, recentlyViewed] =
      await Promise.all([
        this.scrapSchoolRepo.find({
          where: { user: { id: userId } },
          relations: ['school', 'school.images', 'user', 'user.profile'],
        }),
        this.scrapNoticeRepo.find({
          where: { user: { id: userId } },
          relations: [
            'schoolNotice',
            'schoolNotice.school',
            'schoolNotice.school.images',
            'corporateNotice',
            'corporateNotice.corporate',
            'user',
            'user.profile',
          ],
        }),
        this.scrapCorporateRepo.find({
          where: { user: { id: userId } },
          relations: ['corporate', 'user', 'user.profile'],
        }),

        this.recentlyViewedRepo.find({
          where: { user: { id: userId } },
          relations: [
            'schoolNotice',
            'schoolNotice.school',
            'schoolNotice.school.images',
            'corporateNotice',
            'corporateNotice.corporate',
            'user',
            'user.profile',
          ],
          order: {
            viewedAt: 'DESC',
          },
        }),
      ]);

    const transformedSchoolScraps = schoolScraps.map((scrap) =>
      this.toScrapOutput(scrap),
    );

    const transformedNoticeScraps = noticeScraps.map((scrap) =>
      this.toScrapOutput(scrap),
    );

    const transformedCorporateScraps = corporateScraps.map((scrap) =>
      this.toScrapOutput(scrap),
    );

    const transformedrecentlyViewed = recentlyViewed.map((scrap) =>
      this.toScrapOutput(scrap),
    );

    return {
      schoolScraps: transformedSchoolScraps,
      noticeScraps: transformedNoticeScraps,
      corporateScraps: transformedCorporateScraps,
      recentlyViewed: transformedrecentlyViewed,
    };
  }

  async countUserScrapsByType(userId: string): Promise<Record<string, number>> {
    const [corporateCount, schoolCount] = await Promise.all([
      this.scrapCorporateRepo.count({ where: { user: { id: userId } } }),
      this.scrapSchoolRepo.count({ where: { user: { id: userId } } }),
    ]);

    const noticeCountsRaw = await this.scrapNoticeRepo
      .createQueryBuilder('scrap_notices')
      .select('scrap_notices.noticeType', 'noticeType')
      .addSelect('COUNT(*)', 'count')
      .where('scrap_notices.userId = :userId', { userId })
      .groupBy('scrap_notices.noticeType')
      .getRawMany();

    const noticeCounts: Record<string, number> = {
      corporatenotice: 0,
      schoolnotice: 0,
    };

    const typeMap: Record<string, keyof typeof noticeCounts> = {
      SCHOOL: 'schoolnotice',
      CORPORATE: 'corporatenotice',
    };

    for (const row of noticeCountsRaw) {
      const key = typeMap[row.noticeType];
      if (key) {
        noticeCounts[key] = parseInt(row.count, 10);
      }
    }

    return {
      corporate: corporateCount,
      school: schoolCount,
      ...noticeCounts,
    };
  }

  // ─── Scrap School ────────────────────────────────────────────────
  async scrapSchool(schoolId: string, userId: string): Promise<ScrapOutputDto> {
    const user = await this.userRepo.findOne({ where: { id: userId } });

    const entityUser = await this.i18n.t('args.entity.user');
    if (!user)
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityUser } }));

    const school = await this.schoolRepo.findOne({ where: { id: schoolId } });

    const entitySchool = await this.i18n.t('args.entity.school');
    if (!school)
      throw new NotFoundException(
        await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchool } }),
      );

    const existing = await this.scrapSchoolRepo.findOne({
      where: { user: { id: userId }, school: { id: schoolId } },
    });

    if (existing) return plainToInstance(ScrapOutputDto, existing);

    const scrap = this.scrapSchoolRepo.create({ user, school });
    const saved = await this.scrapSchoolRepo.save(scrap);

    return plainToInstance(ScrapOutputDto, this.toScrapOutput(saved));
  }

  async unscrapSchool(schoolId: string, userId: string): Promise<void> {
    const scrap = await this.scrapSchoolRepo.findOne({
      where: { user: { id: userId }, school: { id: schoolId } },
    });
    const entityScrap = await this.i18n.t('args.entity.scrap');
    if (!scrap)
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityScrap } }));
    await this.scrapSchoolRepo.remove(scrap);
  }

  // ─── Scrap Corporate ────────────────────────────────────────────────
  async scrapCorporate(
    corporateId: string,
    userId: string,
  ): Promise<ScrapOutputDto> {
    const user = await this.userRepo.findOne({ where: { id: userId } });

    const entityUser = await this.i18n.t('args.entity.user');
    if (!user)
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityUser } }));

    const corporate = await this.corporateRepo.findOne({
      where: { id: corporateId },
    });

    const entityCorporate = await this.i18n.t('args.entity.corporate');
    if (!corporate)
      throw new NotFoundException(
        await this.i18n.t('common.NOT_FOUND', { args: { entity: entityCorporate } }),
      );

    const existing = await this.scrapCorporateRepo.findOne({
      where: { user: { id: userId }, corporate: { id: corporateId } },
    });

    if (existing) return plainToInstance(ScrapOutputDto, existing);

    const scrap = this.scrapCorporateRepo.create({ user, corporate });
    const saved = await this.scrapCorporateRepo.save(scrap);

    return plainToInstance(ScrapOutputDto, this.toScrapOutput(saved));
  }

  async unscrapCorporate(corporateId: string, userId: string): Promise<void> {
    const scrap = await this.scrapCorporateRepo.findOne({
      where: { user: { id: userId }, corporate: { id: corporateId } },
    });


    const entityScrap = await this.i18n.t('args.entity.scrap');
    if (!scrap)
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityScrap } }));
    await this.scrapCorporateRepo.remove(scrap);
  }

  // ─── Scrap Notice ────────────────────────────────────────────────
  async scrapNotice(
    noticeId: string,
    noticeType: ScrapNoticeType,
    userId: string,
  ): Promise<ScrapOutputDto> {
    const user = await this.userRepo.findOne({ where: { id: userId } });

    const entityUser = await this.i18n.t('args.entity.user');
    if (!user)
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityUser } }));

    let schoolNotice: SchoolNotice | null = null;
    let corporateNotice: JobNotice | null = null;

    if (noticeType === ScrapNoticeType.SCHOOL) {
      schoolNotice = await this.noticeRepo.findOne({ where: { id: noticeId } });

      const entitySchoolNotice = await this.i18n.t('args.entity.schoolNotice');
      if (!schoolNotice)
        throw new NotFoundException(
          await this.i18n.t('common.NOT_FOUND', { args: { entity: entitySchoolNotice } }),
        );
    } else if (noticeType === ScrapNoticeType.CORPORATE) {
      corporateNotice = await this.jobNoticeRepo.findOne({
        where: { id: noticeId },
      });

      const entityCorporateNotice = await this.i18n.t('args.entity.jobNotice');
      if (!corporateNotice)
        throw new NotFoundException(
          await this.i18n.t('common.NOT_FOUND', { args: { entity: entityCorporateNotice } }),
        );
    }

    const existing = await this.scrapNoticeRepo.findOne({
      where: { user: { id: userId }, noticeId, noticeType },
    });
    if (existing) return plainToInstance(ScrapOutputDto, existing);

    const scrap = this.scrapNoticeRepo.create({
      user,
      noticeId,
      noticeType,
      schoolNotice: schoolNotice ?? undefined,
      corporateNotice: corporateNotice ?? undefined,
    });
    const saved = await this.scrapNoticeRepo.save(scrap);

    return plainToInstance(ScrapOutputDto, this.toScrapOutput(saved));
  }

  async unscrapNotice(noticeId: string, userId: string): Promise<void> {
    const scrap = await this.scrapNoticeRepo.findOne({
      where: { user: { id: userId }, noticeId: noticeId },
    });


    const entityScrap = await this.i18n.t('args.entity.scrap');
    if (!scrap)
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityScrap } }));
    await this.scrapNoticeRepo.remove(scrap);
  }

  private toScrapOutput(
    scrap: ScrapSchool | ScrapNotice | ScrapCorporate | RecentlyViewedNotice,
  ): ScrapOutputDto {
    const baseOutput: ScrapOutputDto = {
      id: scrap.id,
      userId: scrap.user.id,
      FullName: scrap.user.profile?.full_name || '',
      createdAt: 'createdAt' in scrap ? scrap.createdAt : null,
      viewedAt: 'viewedAt' in scrap ? scrap.viewedAt : null,
      updatedAt: scrap.updatedAt,
    };

    // ─── School Scrap ──────────────────────
    if ('school' in scrap && scrap.school) {
      return {
        ...baseOutput,
        schoolId: scrap.school.id,
        schoolName: scrap.school.name || '',
        schoolName_en: scrap.school.name_en || '',
        schoolName_vi: scrap.school.name_vi || '',

        schoolIntroduction: scrap.school.introduction || '',
        schoolIntroduction_en: scrap.school.introduction_en || '',
        schoolIntroduction_vi: scrap.school.introduction_vi || '',

        schoolRegion: scrap.school.region || '',
        images: scrap.school.images?.map((img) => img.imageUrl) || [],
      };
    }

    // ─── Corporate Scrap ───────────────────
    if ('corporate' in scrap && scrap.corporate) {
      return {
        ...baseOutput,
        corporateId: scrap.corporate.id,
        corporateName: scrap.corporate.name || '',
        corporateName_en: scrap.corporate.name_en || '',
        corporateName_vi: scrap.corporate.name_vi || '',

        corporateIntroduction: scrap.corporate.greetings || '',
        corporateIntroduction_en: scrap.corporate.greetings_en || '',
        corporateIntroduction_vi: scrap.corporate.greetings_vi || '',

        corporateRegion: scrap.corporate.region || '',
        images: scrap.corporate.images || '',
      };
    }

    // ─── Notice Scrap ──────────────────────
    if ('schoolNotice' in scrap && scrap.schoolNotice) {
      const notice = scrap.schoolNotice;

      return {
        ...baseOutput,
        noticeId: notice.id,
        noticeType: scrap.noticeType,

        noticeTitle: notice.title || '',
        noticeTitle_en: notice.title_en || '',
        noticeTitle_vi: notice.title_vi || '',

        noticeAddress: notice.address || '',
        noticeAddress_en: notice.address_en || '',
        noticeAddress_vi: notice.address_vi || '',

        noticeExperience: notice.qualifications || '',
        noticeExperience_en: notice.qualifications_en || '',
        noticeExperience_vi: notice.qualifications_vi || '',

        specialities: notice.specialities || [],
        noticeRegion: notice.region || '',
        noticeImage: notice.image || '',

        schoolName: notice.school?.name || '',
        schoolName_en: notice.school?.name_en || '',
        schoolName_vi: notice.school?.name_vi || '',

        schoolIntroduction: notice.school?.introduction || '',
        schoolIntroduction_en: notice.school?.introduction_en || '',
        schoolIntroduction_vi: notice.school?.introduction_vi || '',

        schoolRegion: notice.school?.region || '',
        schoolImages:
          notice.school.images?.map((img) => img.imageUrl) || [] || [],
      };
    }

    if ('corporateNotice' in scrap && scrap.corporateNotice) {
      const notice = scrap.corporateNotice;

      return {
        ...baseOutput,
        noticeId: notice.id,
        noticeType: scrap.noticeType,

        noticeTitle: notice.title || '',
        noticeTitle_en: notice.title_en || '',
        noticeTitle_vi: notice.title_vi || '',

        noticeAddress: notice.address || '',
        noticeAddress_en: notice.address_en || '',
        noticeAddress_vi: notice.address_vi || '',

        noticeRegion: notice.region || '',
        noticeImage: notice.image || '',

        corporateName: notice.corporate?.name || '',
        corporateName_en: notice.corporate?.name_en || '',
        corporateName_vi: notice.corporate?.name_vi || '',

        corporateIntroduction: notice.corporate?.greetings || '',
        corporateIntroduction_en: notice.corporate?.greetings_en || '',
        corporateIntroduction_vi: notice.corporate?.greetings_vi || '',

        corporateRegion: notice.corporate?.region || '',
        corporateImages: notice.corporate?.images || '',
      };
    }
    return baseOutput;
  }
}
