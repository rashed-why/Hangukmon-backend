import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { I18nService } from 'nestjs-i18n';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { CorporateChecklist } from '../entities/corporate-checklist.entity';
import { StudyAbroadChecklist } from '../entities/study-abroad-checklist.entity';

import {
  StudyAbroadChecklistInputDto,
  CorporateChecklistInputDto,
} from '../dtos/checklist-input.dto';
import {
  StudyAbroadChecklistUpdateDto,
  CorporateChecklistUpdateDto,
} from '../dtos/checklist-update.dto';
import {
  StudyAbroadChecklistOutputDto,
  CorporateChecklistOutputDto,
} from '../dtos/checklist-output.dto';

@Injectable()
export class ChecklistService {
  constructor(
    @InjectRepository(CorporateChecklist)
    private readonly corporateRepo: Repository<CorporateChecklist>,

    @InjectRepository(StudyAbroadChecklist)
    private readonly studyRepo: Repository<StudyAbroadChecklist>,

    private readonly i18n: I18nService,
  ) {}

  // -------------------- STUDY ABROAD CHECKLIST --------------------

  async findAllStudyAbroad(): Promise<StudyAbroadChecklistOutputDto[]> {
    const checklists = await this.studyRepo.find({ relations: ['user'] });
    return plainToInstance(StudyAbroadChecklistOutputDto, checklists);
  }

  async getStudyChecklist(
    userId: string,
  ): Promise<StudyAbroadChecklistOutputDto> {
    try {
      const checklist = await this.studyRepo.findOne({
        where: { user: { id: userId } },
        relations: ['user'],
      });
      return plainToInstance(StudyAbroadChecklistOutputDto, checklist);
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.messages.fetchFailed');
    }
  }

  async createStudyChecklist(
    userId: string,
    dto: StudyAbroadChecklistInputDto,
  ): Promise<StudyAbroadChecklistOutputDto> {
    const existing = await this.studyRepo.findOne({
      where: { user: { id: userId } },
    });
    if (existing)
      throw new BadRequestException(await this.i18n.t('checklist.messages.exists'));

    const checklist = this.studyRepo.create({
      preparing_to_study_abroad_and_finding_information: dto.preparing,
      admission_application_and_acceptance: dto.admission,
      visa_application_and_issuance: dto.visa,
      entry_into_korea: dto.entry,
      school_life: dto.school,
      user: { id: userId },
    });
    await this.studyRepo.save(checklist);
    return plainToInstance(StudyAbroadChecklistOutputDto, checklist);
  }

  async updateStudyChecklist(
    userId: string,
    dto: StudyAbroadChecklistUpdateDto,
  ): Promise<StudyAbroadChecklistOutputDto> {
    const checklist = await this.studyRepo.findOne({
      where: { user: { id: userId } },
    });
    const entityChecklist = await this.i18n.t('args.entity.checklist');
    if (!checklist) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityChecklist } }));

    checklist.admission_application_and_acceptance = dto.admission;
    checklist.entry_into_korea = dto.entry;
    checklist.preparing_to_study_abroad_and_finding_information = dto.preparing;
    checklist.visa_application_and_issuance = dto.visa;
    checklist.school_life = dto.school;

    await this.studyRepo.save(checklist);
    return plainToInstance(StudyAbroadChecklistOutputDto, checklist);
  }

  async deleteStudyChecklist(userId: string): Promise<void> {
    const checklist = await this.studyRepo.findOne({
      where: { user: { id: userId } },
    });
    const entityChecklist = await this.i18n.t('args.entity.checklist');
    if (!checklist) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityChecklist } }));
    await this.studyRepo.remove(checklist);
  }

  // -------------------- CORPORATE CHECKLIST --------------------

  async findAllCorporate(): Promise<CorporateChecklistOutputDto[]> {
    const checklists = await this.corporateRepo.find({ relations: ['user'] });
    return plainToInstance(CorporateChecklistOutputDto, checklists);
  }

  async getCorporateChecklist(
    userId: string,
  ): Promise<CorporateChecklistOutputDto> {
    const checklist = await this.corporateRepo.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });
    return plainToInstance(CorporateChecklistOutputDto, checklist);
  }

  async createCorporateChecklist(
    userId: string,
    dto: CorporateChecklistInputDto,
  ): Promise<CorporateChecklistOutputDto> {
    const existing = await this.corporateRepo.findOne({
      where: { user: { id: userId } },
    });
    if (existing)
      throw new BadRequestException(await this.i18n.t('checklist.messages.exists'));

    const checklist = this.corporateRepo.create({
      determining_areas_and_seeking_information: dto.determination,
      apply_for_public_notice_and_pass: dto.public_notice,
      check_and_apply_for_suitable_visa: dto.visa,
      entry_into_korea: dto.entry,
      corporate_life: dto.corporate,
      user: { id: userId },
    });
    await this.corporateRepo.save(checklist);
    return plainToInstance(CorporateChecklistOutputDto, checklist);
  }

  async updateCorporateChecklist(
    userId: string,
    dto: CorporateChecklistUpdateDto,
  ): Promise<CorporateChecklistOutputDto> {
    const checklist = await this.corporateRepo.findOne({
      where: { user: { id: userId } },
    });
    const entityChecklist = await this.i18n.t('args.entity.checklist');
    if (!checklist) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityChecklist } }));

    checklist.determining_areas_and_seeking_information = dto.determination;
    checklist.apply_for_public_notice_and_pass = dto.public_notice;
    checklist.check_and_apply_for_suitable_visa = dto.visa;
    checklist.entry_into_korea = dto.entry;
    checklist.corporate_life = dto.corporate;

    await this.corporateRepo.save(checklist);
    return plainToInstance(CorporateChecklistOutputDto, checklist);
  }

  async deleteCorporateChecklist(userId: string): Promise<void> {
    const checklist = await this.corporateRepo.findOne({
      where: { user: { id: userId } },
    });
    const entityChecklist = await this.i18n.t('args.entity.checklist');
    if (!checklist) throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityChecklist } }));
    await this.corporateRepo.remove(checklist);
  }
}
