// src/config/config.service.ts
import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Config } from '../entities/config.entity';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class ConfigService {
  constructor(
    @InjectRepository(Config)
    private readonly configRepository: Repository<Config>,
    private readonly i18n: I18nService,
  ) {}

  async createConfig(data: Partial<Config>): Promise<Config> {
    try {
      const config = this.configRepository.create(data);
      return await this.configRepository.save(config);
    } catch (error) {
      throw new InternalServerErrorException(await this.i18n.t('config.messages.createFailed'));
    }
  }

  async updateConfig(id: string, data: Partial<Config>): Promise<Config> {
    try {
      const config = await this.configRepository.findOne({ where: { id } });
      if (!config) {
        throw new NotFoundException(await this.i18n.t('config.messages.notFound'));
      }
      Object.assign(config, data);
      return await this.configRepository.save(config);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(await this.i18n.t('config.messages.updateFailed'));
    }
  }

  async deleteConfig(id: string): Promise<void> {
    try {
      const config = await this.configRepository.findOne({ where: { id } });
      if (!config) {
        throw new NotFoundException(await this.i18n.t('config.messages.notFound'));
      }
      await this.configRepository.remove(config);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(await this.i18n.t('config.messages.deleteFailed'));
    }
  }

  async getAllConfigs(): Promise<Config[]> {
    return this.configRepository.find(); // No need for try/catch unless you're doing complex joins or processing
  }

  async getConfigByKey(key: string): Promise<Config | null> {
    return this.configRepository.findOne({ where: { key } });
  }
}
