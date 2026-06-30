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
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AnyFilesInterceptor, FileFieldsInterceptor } from '@nestjs/platform-express';
import { CorporateNoticeInputDto } from '../dtos/corporate-notice-input.dto';
import { CorporateNoticeUpdateDto } from '../dtos/corporate-notice-update.dto';
import { CorporateNoticeOutputDto } from '../dtos/corporate-notice-output.dto';
import { PartialUpdateCorporateNoticeDto } from '../dtos/corporate-partial-update.dto';
import { CorporateNoticeService } from '../services/corporate_job_notice.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../auth/guards/optional-jwt-auth.guard';
import { I18nService } from 'nestjs-i18n';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import {
  buildPaginatedResponse,
  PaginatedResponse,
} from '../../common/helpers/pagination.helper';
import { CorporateNoticeQueryDto } from '../dtos/corporate-notice-query.dto';
import { ResponseDto } from '../../common/dtos/response.dto';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { File } from 'multer';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../user/entities/user.entity';
import { FilenameDecodePipe } from '../../common/pipes/filename-decode.pipe';
import { validateFileSizes } from '../../common/helpers/filesize-validation.helper';

@ApiTags('Corporate & School Job Notice')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@Controller('corporate-notice')
export class CorporateNoticeController {
  constructor(
    private readonly service: CorporateNoticeService,
    private readonly i18n: I18nService,
  ) {}

  @Get('regions')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get list of distinct regions from job notice' })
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
  @ApiOperation({
    summary: 'Fetch paginated, filtered, and sortable job notices',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @Query() filters: CorporateNoticeQueryDto,
    @CurrentUser() user: User | null,
  ): Promise<ResponseDto<PaginatedResponse<CorporateNoticeOutputDto>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [notices, total] = user
        ? await this.service.findAll(
            pageNum,
            limitNum,
            sortBy,
            orderDirection,
            filters,
            user.id,
          )
        : await this.service.findAll(
            pageNum,
            limitNum,
            sortBy,
            orderDirection,
            filters,
          );
      const paginatedData = buildPaginatedResponse(
        notices,
        total,
        pageNum,
        limitNum,
      );

      return generateSuccessResponse(
        this.i18n,
        'notice.messages.fetchSuccess',
        paginatedData,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'notice.messages.fetchFailed',
      );
    }
  }

  @Get('by-corporate/:corporateId')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Fetch job notices by corporateId with pagination' })
  @ApiParam({ name: 'corporateId', type: 'string', format: 'uuid' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async findByCorporateId(
    @Param('corporateId', ParseUUIDPipe) corporateId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @CurrentUser() user: User | null,
  ): Promise<
    ResponseDto<{
      data: CorporateNoticeOutputDto[];
      meta: {
        totalRecord: number;
        currentPage: number;
        totalPages: number;
        nextPage: number | null;
        prevPage: number | null;
      };
    }>
  > {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [notices, total] = user
        ? await this.service.findByCorporateId(
            corporateId,
            pageNum,
            limitNum,
            sortBy,
            orderDirection,
            user.id,
          )
        : await this.service.findByCorporateId(
            corporateId,
            pageNum,
            limitNum,
            sortBy,
            orderDirection,
          );
      const paginated = buildPaginatedResponse(
        notices,
        total,
        pageNum,
        limitNum,
      );

      return generateSuccessResponse(
        this.i18n,
        'notice.messages.fetchSuccess',
        paginated,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'notice.messages.fetchFailed',
      );
    }
  }

  @Post()
  @Roles('ADMIN', 'SCHOOL', 'COMPANY')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create a job notice' })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'attachments', maxCount: 10 },
      { name: 'documentationForms', maxCount: 10 },
      { name: 'image', maxCount: 3 },
    ]),
  )
  async createNotice(
    @Body() dto: CorporateNoticeInputDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      attachments?: File[];
      documentationForms?: File[];
      image: File[];
    },
    @CurrentUser() user: User,
  ): Promise<ResponseDto<CorporateNoticeOutputDto>> {
    try {
      await validateFileSizes(files, {
        attachments: 100,
        documentationForms: 100,
        image: 5,
      });
      const notice = await this.service.create(dto, files, user.id);
      return generateSuccessResponse(
        this.i18n,
        'notice.messages.createSuccess',
        notice,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'notice.messages.createFailed',
      );
    }
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Fetch a job notice by UUID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findOneNotice(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User | null,
  ): Promise<ResponseDto<CorporateNoticeOutputDto>> {
    try {
      const notice = user
        ? await this.service.findOne(id, user.id)
        : await this.service.findOne(id);
      return generateSuccessResponse(
        this.i18n,
        'notice.messages.fetchSuccess',
        notice,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'notice.messages.fetchFailed',
      );
    }
  }

  @Patch(':id')
  @Roles('ADMIN', 'SCHOOL', 'COMPANY')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Update a job notice' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async updateNotice(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CorporateNoticeUpdateDto,
  ): Promise<ResponseDto<CorporateNoticeOutputDto>> {
    try {
      const notice = await this.service.update(id, dto);
      return generateSuccessResponse(
        this.i18n,
        'notice.messages.updateSuccess',
        notice,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'notice.messages.updateFailed',
      );
    }
  }

  @Patch(':id/partial')
  @Roles('ADMIN', 'SCHOOL', 'COMPANY')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'attachments', maxCount: 10 },
      { name: 'documentationForms', maxCount: 10 },
      { name: 'image', maxCount: 3 },
    ]),
  )
  async partialUpdateNotice(
    @Param('id') id: string,
    @Body() dto: PartialUpdateCorporateNoticeDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      attachments?: File[];
      documentationForms?: File[];
      image: File[];
    },
  ): Promise<CorporateNoticeOutputDto> {
    try {
      await validateFileSizes(files, {
        attachments: 100,
        documentationForms: 100,
        image: 5,
      });
      return await this.service.partialUpdate(id, dto, files);
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'notice.messages.createFailed',
      );
    }
  }

  @Delete(':id')
  @Roles('ADMIN', 'SCHOOL', 'COMPANY')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Delete a job notice by UUID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async removeNotice(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.remove(id);
      return generateSuccessResponse(
        this.i18n,
        'notice.messages.deleteSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'notice.messages.deleteFailed',
      );
    }
  }
}
