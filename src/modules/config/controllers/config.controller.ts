// src/config/config.controller.ts
import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    UseGuards,
    NotFoundException,
    InternalServerErrorException,
  } from '@nestjs/common';
  import { ApiBearerAuth } from '@nestjs/swagger';
  import { ConfigService } from '../services/config.service';
  import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
  import { RolesGuard } from '../../auth/guards/roles.guard';
  import { Roles } from '../../auth/decorators/roles.decorator';
  import { ConfigInput } from '../dtos/config-input.dto';
  import { ConfigOutput } from '../dtos/config-output.dto';
  import { ResponseDto } from '../../common/dtos/response.dto';
  import { I18nService } from 'nestjs-i18n';
  import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
  import { generateSuccessResponse, generateErrorResponse } from '../../common/helpers/response.helper';


  @WithAcceptLanguageHeader()
  @Controller('config')
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard, RolesGuard)
  export class ConfigController {
    constructor(
      private readonly configService: ConfigService,
      private readonly i18n: I18nService,
    ) {}

    @Get()
    @Roles('ADMIN')
    async getAll(): Promise<ResponseDto<ConfigOutput[]>> {
      try {
        const configs = await this.configService.getAllConfigs();
        return generateSuccessResponse(this.i18n, 'config.messages.getAllSuccess', configs);
      } catch (error) {
        throw generateErrorResponse(this.i18n, 'config.messages.getAllFailed');
      }
    }

    @Get(':key')
    @Roles('ADMIN')
    async getByKey(@Param('key') key: string): Promise<ResponseDto<ConfigOutput>> {
      try {
        const config = await this.configService.getConfigByKey(key);
        if (!config) {
          throw generateErrorResponse(this.i18n, 'config.messages.notFound');
        }
        return generateSuccessResponse(this.i18n, 'config.messages.getByKeySuccess', config);
      } catch (error) {
        throw error instanceof NotFoundException
          ? error
          : generateErrorResponse(this.i18n, 'config.messages.getByKeyFailed');
      }
    }

  
  @Post()
  @Roles('ADMIN')
  async create(@Body() body: ConfigInput): Promise<ResponseDto<ConfigOutput>> {
    try {
      const config = await this.configService.createConfig(body);
      return generateSuccessResponse(this.i18n, 'config.messages.createSuccess', config);
    } catch (error) {
      throw generateErrorResponse(this.i18n, 'config.messages.createFailed');
    }
  }

  @Patch(':id')
  @Roles('ADMIN')
  async update(
    @Param('id') id: string,
    @Body() body: ConfigInput,
  ): Promise<ResponseDto<ConfigOutput>> {
    try {
      const config = await this.configService.updateConfig(id, body);
      return generateSuccessResponse(this.i18n, 'config.messages.updateSuccess', config);
    } catch (error) {
      throw generateErrorResponse(this.i18n, 'config.messages.updateFailed');
    }
  }

  @Delete(':id')
  @Roles('ADMIN')
  async delete(@Param('id') id: string): Promise<ResponseDto<void>> {
    try {
      await this.configService.deleteConfig(id);
      return generateSuccessResponse(this.i18n, 'config.messages.deleteSuccess', undefined);
    } catch (error) {
      throw generateErrorResponse(this.i18n, 'config.messages.deleteFailed');
    }
  }
  }
  