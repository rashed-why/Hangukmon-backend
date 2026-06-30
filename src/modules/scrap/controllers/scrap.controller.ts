import {
  Controller,
  Get,
  Post,
  Delete,
  UseGuards,
  Param,
  ParseUUIDPipe,
  Header,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { ScrapService } from '../services/scrap.service';
import {
  ScrapOutputDto,
  ScrapGroupedOutputDto,
} from '../dtos/scrap-output.dto';
import { User } from '../../user/entities/user.entity';
import { I18nService } from 'nestjs-i18n';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ScrapNoticeType } from '../enums/scrap.enums';

@ApiTags('Scrap')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('scrap')
export class ScrapController {
  constructor(
    private readonly service: ScrapService,
    private readonly i18n: I18nService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Fetch all user scraps' })
  async findAll(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<ScrapGroupedOutputDto>> {
    try {
      const scraps = await this.service.findAll(user.id);
      return generateSuccessResponse(
        this.i18n,
        'scrap.messages.fetchSuccess',
        scraps,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'scrap.messages.fetchFailed',
      );
    }
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get total number of scraps grouped by type' })
  async getScrapSummary(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<Record<string, number>>> {
    try {
      const summary = await this.service.countUserScrapsByType(user.id);
      return generateSuccessResponse(
        this.i18n,
        'scrap.messages.fetchSuccess',
        summary,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'scrap.messages.fetchFailed',
      );
    }
  }

  // ─── SCRAP SCHOOL ────────────────────────────────

  @Post('/school/:schoolId')
  @ApiParam({ name: 'schoolId', type: 'string', format: 'uuid' })
  @ApiOperation({ summary: 'Scrap a school' })
  async scrapSchool(
    @CurrentUser() user: User,
    @Param('schoolId', ParseUUIDPipe) schoolId: string,
  ): Promise<ResponseDto<ScrapOutputDto>> {
    try {
      const result = await this.service.scrapSchool(schoolId, user.id);
      return generateSuccessResponse(
        this.i18n,
        'scrap.messages.schoolScrapSuccess',
        result,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'scrap.messages.schoolScrapFailed',
      );
    }
  }

  @Delete('/school/:schoolId')
  @ApiParam({ name: 'schoolId', type: 'string', format: 'uuid' })
  @ApiOperation({ summary: 'Unscrap a school' })
  async unscrapSchool(
    @CurrentUser() user: User,
    @Param('schoolId', ParseUUIDPipe) schoolId: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.unscrapSchool(schoolId, user.id);
      return generateSuccessResponse(
        this.i18n,
        'scrap.messages.schoolUnscrapSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'scrap.messages.schoolUnscrapFailed',
      );
    }
  }

  // ─── SCRAP Corporate ────────────────────────────────

  @Post('/corporate/:corporateId')
  @ApiParam({ name: 'corporateId', type: 'string', format: 'uuid' })
  @ApiOperation({ summary: 'Scrap a corporate org.' })
  async scrapCorporate(
    @CurrentUser() user: User,
    @Param('corporateId', ParseUUIDPipe) corporateId: string,
  ): Promise<ResponseDto<ScrapOutputDto>> {
    try {
      const result = await this.service.scrapCorporate(corporateId, user.id);
      return generateSuccessResponse(
        this.i18n,
        'scrap.messages.schoolScrapSuccess',
        result,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'scrap.messages.schoolScrapFailed',
      );
    }
  }

  @Delete('/corporate/:corporateId')
  @ApiParam({ name: 'corporateId', type: 'string', format: 'uuid' })
  @ApiOperation({ summary: 'Unscrap a corporate org.' })
  async unscrapCorporate(
    @CurrentUser() user: User,
    @Param('corporateId', ParseUUIDPipe) corporateId: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.unscrapCorporate(corporateId, user.id);
      return generateSuccessResponse(
        this.i18n,
        'scrap.messages.schoolUnscrapSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'scrap.messages.schoolUnscrapFailed',
      );
    }
  }

  // ─── SCRAP NOTICE ────────────────────────────────

  @Post('/notice/:noticeType/:noticeId')
  @ApiParam({ name: 'noticeId', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'noticeType', enum: ScrapNoticeType })
  @ApiOperation({ summary: 'Scrap a notice' })
  async scrapNotice(
    @CurrentUser() user: User,
    @Param('noticeId', ParseUUIDPipe) noticeId: string,
    @Param('noticeType') noticeType: ScrapNoticeType,
  ): Promise<ResponseDto<ScrapOutputDto>> {
    try {
      const result = await this.service.scrapNotice(
        noticeId,
        noticeType,
        user.id,
      );
      return generateSuccessResponse(
        this.i18n,
        'scrap.messages.noticeScrapSuccess',
        result,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'scrap.messages.noticeScrapFailed',
      );
    }
  }

  @Delete('/notice/:noticeId')
  @ApiParam({ name: 'noticeId', type: 'string', format: 'uuid' })
  @ApiOperation({ summary: 'Unscrap a notice' })
  async unscrapNotice(
    @CurrentUser() user: User,
    @Param('noticeId', ParseUUIDPipe) noticeId: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.unscrapNotice(noticeId, user.id);
      return generateSuccessResponse(
        this.i18n,
        'scrap.messages.noticeUnscrapSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'scrap.messages.noticeUnscrapFailed',
      );
    }
  }
}
