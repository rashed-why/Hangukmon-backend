import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Post,
  Delete,
  UseGuards,
  UseInterceptors,
  ParseUUIDPipe,
  UploadedFiles,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';
import {
  AnyFilesInterceptor,
  FileFieldsInterceptor,
} from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../auth/guards/optional-jwt-auth.guard';
import { CorporateService } from '../services/corporate.service';
import { CorporateInputDto } from '../dtos/corporate-input.dto';
import { CorporateUpdateDto } from '../dtos/corporate-update.dto';
import { CorporateOutputDto } from '../dtos/corporate-output.dto';
import { PartialUpdateCorporateDto } from '../dtos/corporate-partial-update.dto';
import { I18nService } from 'nestjs-i18n';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../user/entities/user.entity';
import { SituationEnum } from '../enums/corporate.enums';
import { CorporateQueryDto } from '../dtos/corporate-query.dto';
import { FilenameDecodePipe } from '../../common/pipes/filename-decode.pipe';

@ApiTags('Corporate')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@Controller('corporate')
export class CorporateController {
  constructor(
    private readonly service: CorporateService,
    private readonly i18n: I18nService,
  ) {}

  @Get('regions')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get list of distinct regions from corporates' })
  async getRegions(): Promise<ResponseDto<string[]>> {
    try {
      const regions = await this.service.getRegions();
      return generateSuccessResponse(
        this.i18n,
        'corporate.messages.fetchSuccess',
        regions,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'corporate.messages.fetchFailed',
      );
    }
  }

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Fetch all corporates org.' })
  async findAll(
    @CurrentUser() user: User | null,
    @Query() dto: CorporateQueryDto,

  ): Promise<ResponseDto<CorporateOutputDto[]>> {
    try {
      const corporates = user
        ? await this.service.findAll(dto, user.id)
        : await this.service.findAll(dto);
      return generateSuccessResponse(
        this.i18n,
        'corporate.messages.fetchSuccess',
        corporates,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'corporate.messages.fetchFailed',
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Fetch single corporate org. by UUID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<ResponseDto<CorporateOutputDto>> {
    try {
      const corporate = await this.service.findOne(id);
      return generateSuccessResponse(
        this.i18n,
        'corporate.messages.fetchSuccess',
        corporate,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'corporate.messages.fetchFailed',
      );
    }
  }

  @Get('status-summary/:corporateId')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get count of job applications by status' })
  @ApiParam({ name: 'corporateId', type: 'string', format: 'uuid' })
  async getCorporateNoticeStatusSummary(
    @Param('corporateId', new ParseUUIDPipe()) corporateId: string,
  ): Promise<ResponseDto<Record<SituationEnum, number>>> {
    try {
      const summary =
        await this.service.countCorporateNoticeByStatus(corporateId);
      return generateSuccessResponse(
        this.i18n,
        'summary.messages.fetchSuccess',
        summary,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'summary.messages.fetchFailed',
      );
    }
  }

  @Post()
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'images', maxCount: 10 }], {
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB per file
  }))
  @ApiOperation({ summary: 'Create a new corporate org.' })
  async create(
    @Body() dto: CorporateInputDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      images?: File[];
    },
    @CurrentUser() user: User,
  ): Promise<ResponseDto<CorporateOutputDto>> {
    try {
      const corporate = await this.service.create(dto, files, user.id);
      return generateSuccessResponse(
        this.i18n,
        'corporate.messages.createSuccess',
        corporate,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'corporate.messages.createFailed',
      );
    }
  }

  @Patch(':id')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update an existing corporate org.' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async update(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CorporateUpdateDto,
  ): Promise<ResponseDto<CorporateOutputDto>> {
    try {
      const corporate = await this.service.update(id, user.id, dto);
      return generateSuccessResponse(
        this.i18n,
        'corporate.messages.updateSuccess',
        corporate,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'corporate.messages.updateFailed',
      );
    }
  }

  @Patch(':id/partial')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'images', maxCount: 10 }], {
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB per file
  }))
  @ApiOperation({ summary: 'Partially update a corporate org.' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async partialUpdateCorporate(
    @Param('id') id: string,
    @Body() dto: PartialUpdateCorporateDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      images: File[];
    },
  ): Promise<CorporateOutputDto> {
    try {
      return await this.service.partialUpdate(id, dto, files);
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'notice.messages.updateFailed',
      );
    }
  }

  @Delete(':id')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Delete a corporate org.' })
  @ApiParam({ name: 'id', required: true })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.remove(id);
      return generateSuccessResponse(
        this.i18n,
        'corporate.messages.deleteSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'corporate.messages.deleteFailed',
      );
    }
  }
}
