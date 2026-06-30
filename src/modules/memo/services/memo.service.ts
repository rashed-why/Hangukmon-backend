import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Memo } from '../entities/memo.entity';
import { MemoInputDto } from '../dtos/memo-input.dto';
import { MemoUpdateDto } from '../dtos/memo-update.dto';
import { MemoOutputDto } from '../dtos/memo-output.dto';
import { plainToInstance } from 'class-transformer';
import { I18nService } from 'nestjs-i18n';
import { User } from '../../user/entities/user.entity';

@Injectable()
export class MemoService {
  constructor(
    @InjectRepository(Memo)
    private readonly repo: Repository<Memo>,
    private readonly i18n: I18nService,
  ) {}

  async findAll(
    userId: string,
    page = 1,
    limit = 10,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
  ): Promise<[MemoOutputDto[], number]> {
    const [memos, total] = await this.repo.findAndCount({
      where: { userId },
      order: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['creator', 'creator.profile'],
    });

    const output = memos.map((memo) =>
      plainToInstance(MemoOutputDto, memo, {
        excludeExtraneousValues: true,
      }),
    );

    return [output, total];
  }

  async findOne(id: string): Promise<MemoOutputDto> {
    const memo = await this.repo.findOne({
      where: { id },
      relations: ['creator', 'creator.profile'],
    });

    if (!memo) {
      const entityMemo = await this.i18n.t('common.entities.memo');
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityMemo } }));
    }

    return plainToInstance(MemoOutputDto, memo, {
      excludeExtraneousValues: true,
    });
  }

  async create(dto: MemoInputDto, creatorId: string): Promise<MemoOutputDto> {
    const memo = this.repo.create({
      creator: { id: creatorId } as User,
      ...dto,
    });

    const savedMemo = await this.repo.save(memo);

    return plainToInstance(MemoOutputDto, savedMemo, {
      excludeExtraneousValues: true,
    });
  }

  async update(id: string, dto: MemoUpdateDto): Promise<MemoOutputDto> {
    const memo = await this.repo.findOne({
      where: { id },
    });

    if (!memo) {
      const entityMemo = await this.i18n.t('common.entities.memo');
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityMemo } }));
    }

    const updatedMemo = this.repo.merge(memo, dto);
    const savedMemo = await this.repo.save(updatedMemo);

    return plainToInstance(MemoOutputDto, savedMemo, {
      excludeExtraneousValues: true,
    });
  }

  async remove(id: string): Promise<void> {
    const memo = await this.repo.findOne({
      where: { id },
    });

    if (!memo) {
      const entityMemo = await this.i18n.t('common.entities.memo');
      throw new NotFoundException(await this.i18n.t('common.NOT_FOUND', { args: { entity: entityMemo } }));
    }

    await this.repo.remove(memo);
  }
}
