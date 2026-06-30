import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Post,
  Delete,
  UseGuards,
  ParseUUIDPipe,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { ChecklistService } from '../services/checklist.service';
import { User } from '../../user/entities/user.entity';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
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
import { I18nService } from 'nestjs-i18n';
import { ResponseDto } from '../../common/dtos/response.dto';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';

@ApiTags('Checklist')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@Controller('checklist')
export class ChecklistController {
  constructor(
    private readonly service: ChecklistService,
    private readonly i18n: I18nService,
  ) {}

  // ======= STUDY ABROAD CHECKLIST =======

  @Get('study-abroad')
  @Roles('USER')
  @ApiOperation({ summary: 'Fetch study abroad checklist for a user' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getStudyAbroadChecklist(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<StudyAbroadChecklistOutputDto>> {
    try {
      const checklist = await this.service.getStudyChecklist(user.id);
      return generateSuccessResponse(
        this.i18n,
        'checklist.fetchSuccess',
        checklist,
      );
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.fetchFailed');
    }
  }

  @Post('study-abroad')
  @Roles('USER')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Create study abroad checklist' })
  async createStudyAbroad(
    @CurrentUser() user: User,
    @Body() dto: StudyAbroadChecklistInputDto,
  ): Promise<ResponseDto<StudyAbroadChecklistOutputDto>> {
    try {
      const checklist = await this.service.createStudyChecklist(user.id, dto);
      return generateSuccessResponse(
        this.i18n,
        'checklist.createSuccess',
        checklist,
      );
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.createFailed');
    }
  }

  @Patch('study-abroad')
  @Roles('USER')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Update study abroad checklist' })
  async updateStudyAbroad(
    @CurrentUser() user: User,
    @Body() dto: StudyAbroadChecklistUpdateDto,
  ): Promise<ResponseDto<StudyAbroadChecklistOutputDto>> {
    try {
      const checklist = await this.service.updateStudyChecklist(user.id, dto);
      return generateSuccessResponse(
        this.i18n,
        'checklist.updateSuccess',
        checklist,
      );
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.updateFailed');
    }
  }

  @Delete('study-abroad/:id')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Delete study abroad checklist' })
  async deleteStudyAbroad(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.deleteStudyChecklist(id);
      return generateSuccessResponse(
        this.i18n,
        'checklist.deleteSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.deleteFailed');
    }
  }

  // ======= CORPORATE CHECKLIST =======

  @Get('corporate')
  @Roles('USER')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Fetch corporate checklist for a user' })
  async getCorporateChecklist(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<CorporateChecklistOutputDto>> {
    try {
      const checklist = await this.service.getCorporateChecklist(user.id);
      return generateSuccessResponse(
        this.i18n,
        'checklist.fetchSuccess',
        checklist,
      );
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.fetchFailed');
    }
  }

  @Post('corporate')
  @Roles('USER')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Create corporate checklist' })
  async createCorporate(
    @CurrentUser() user: User,
    @Body() dto: CorporateChecklistInputDto,
  ): Promise<ResponseDto<CorporateChecklistOutputDto>> {
    try {
      const checklist = await this.service.createCorporateChecklist(
        user.id,
        dto,
      );
      return generateSuccessResponse(
        this.i18n,
        'checklist.createSuccess',
        checklist,
      );
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.createFailed');
    }
  }

  @Patch('corporate')
  @Roles('USER')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Update corporate checklist' })
  async updateCorporate(
    @CurrentUser() user: User,
    @Body() dto: CorporateChecklistUpdateDto,
  ): Promise<ResponseDto<CorporateChecklistOutputDto>> {
    try {
      const checklist = await this.service.updateCorporateChecklist(
        user.id,
        dto,
      );
      return generateSuccessResponse(
        this.i18n,
        'checklist.updateSuccess',
        checklist,
      );
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.updateFailed');
    }
  }

  @Delete('corporate/:id')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Delete corporate checklist' })
  async deleteCorporate(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.deleteCorporateChecklist(id);
      return generateSuccessResponse(
        this.i18n,
        'checklist.deleteSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(error, this.i18n, 'checklist.deleteFailed');
    }
  }
}
