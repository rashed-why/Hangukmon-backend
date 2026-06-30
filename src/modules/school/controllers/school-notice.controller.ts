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
import {
  AnyFilesInterceptor,
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import { SchoolNoticeInputDto } from '../dtos/school-notice-input.dto';
import { SchoolNoticeUpdateDto } from '../dtos/school-notice-update.dto';
import {
  SchoolNoticeOutputDto,
  MixedNoticeOutputDto,
} from '../dtos/school-notice-output.dto';
import { SchoolNoticeQueryDto } from '../dtos/school-notice-query.dto';
import { PartialUpdateSchoolNoticeDto } from '../dtos/school-notice-partial-update.dto';
import { SchoolNoticeService } from '../services/school-notice.service';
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
import { ResponseDto } from '../../common/dtos/response.dto';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { File } from 'multer';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../user/entities/user.entity';
import { FilenameDecodePipe } from '../../common/pipes/filename-decode.pipe';
import { validateFileSizes } from '../../common/helpers/filesize-validation.helper';

@ApiTags('School Notice')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@Controller('school-notice')
export class SchoolNoticeController {
  constructor(
    private readonly service: SchoolNoticeService,
    private readonly i18n: I18nService,
  ) {}


  @Get('regions')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get list of distinct regions from school notices' })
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
    summary: 'Fetch paginated, filtered, and sortable school notices',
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
    @Query() filters: SchoolNoticeQueryDto,
    @CurrentUser() user: User | null,
  ): Promise<ResponseDto<PaginatedResponse<MixedNoticeOutputDto>>> {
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

  @Get('by-school/:schoolId')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Fetch school notices by schoolId with pagination' })
  @ApiParam({ name: 'schoolId', type: 'string', format: 'uuid' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async findBySchoolId(
    @Param('schoolId', ParseUUIDPipe) schoolId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @CurrentUser() user: User | null,
  ): Promise<
    ResponseDto<{
      data: SchoolNoticeOutputDto[];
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
        ? await this.service.findBySchoolId(
            schoolId,
            pageNum,
            limitNum,
            sortBy,
            orderDirection,
            user.id,
          )
        : await this.service.findBySchoolId(
            schoolId,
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
  @Roles('ADMIN', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create a school notice' })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'attachments', maxCount: 10 },
      { name: 'documentationForms', maxCount: 10 },
      { name: 'image', maxCount: 3 },
    ]),
  )
  async createNotice(
    @Body() dto: SchoolNoticeInputDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      attachments?: File[];
      documentationForms?: File[];
      image: File[];
    },
    @CurrentUser() user: User,
  ): Promise<ResponseDto<SchoolNoticeOutputDto>> {
    try {
      await validateFileSizes(files, {
        image: 5,
        attachments: 100,
        documentationForms: 100,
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

  @Patch(':id/partial')
  @Roles('ADMIN', 'SCHOOL')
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
    @Body() dto: PartialUpdateSchoolNoticeDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      attachments?: File[];
      documentationForms?: File[];
      image: File[];
    },
  ): Promise<SchoolNoticeOutputDto> {
    try {
      await validateFileSizes(files, {
        image: 5,
        attachments: 100,
        documentationForms: 100,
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

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Fetch a school notice by UUID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findOneNotice(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User | null,
  ): Promise<ResponseDto<SchoolNoticeOutputDto>> {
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
  @Roles('ADMIN', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Update a school notice' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async updateNotice(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SchoolNoticeUpdateDto,
  ): Promise<ResponseDto<SchoolNoticeOutputDto>> {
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

  @Delete(':id')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Delete a school notice by UUID' })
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
