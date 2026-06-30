import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Post,
  Delete,
  UseGuards,
  Query,
  UseInterceptors,
  ParseUUIDPipe,
  UploadedFiles,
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
import { SchoolService } from '../services/school.service';
import { SchoolInputDto, SchoolCheckDto } from '../dtos/school-input.dto';
import { SchoolUpdateDto } from '../dtos/school-update.dto';
import { SchoolOutputDto } from '../dtos/school-output.dto';
import { I18nService } from 'nestjs-i18n';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { PartialUpdateSchoolDto } from '../dtos/school-notice-partial-update.dto';
import { User } from '../../user/entities/user.entity';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SituationEnum } from '../enums/school.enums';
import { SchoolQueryDto } from '../dtos/school-query.dto';
import { FilenameDecodePipe } from '../../common/pipes/filename-decode.pipe';

@ApiTags('School')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@Controller('school')
export class SchoolController {
  constructor(
    private readonly service: SchoolService,
    private readonly i18n: I18nService,
  ) {}

  @Get('regions')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get list of distinct regions from schools' })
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
  @ApiOperation({ summary: 'Fetch all schools' })
  async findAll(
    @CurrentUser() user: User | null,
    @Query() dto: SchoolQueryDto,
  ): Promise<ResponseDto<SchoolOutputDto[]>> {
    try {
      const schools = user
        ? await this.service.findAll(dto, user.id)
        : await this.service.findAll(dto);
      return generateSuccessResponse(
        this.i18n,
        'school.messages.fetchSuccess',
        schools,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'school.messages.fetchFailed',
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Fetch single school by UUID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<ResponseDto<SchoolOutputDto>> {
    try {
      const school = await this.service.findOne(id);
      return generateSuccessResponse(
        this.i18n,
        'school.messages.fetchSuccess',
        school,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'school.messages.fetchFailed',
      );
    }
  }

  @Get('study-summary/:schoolId')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get count of job applications by status' })
  @ApiParam({ name: 'schoolId', type: 'string', format: 'uuid' })
  async getSchoolNoticeStatusSummary(
    @Param('schoolId', new ParseUUIDPipe()) schoolId: string,
  ): Promise<ResponseDto<Record<SituationEnum, number>>> {
    try {
      const summary = await this.service.countSchoolNoticeByStatus(schoolId);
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

  @Get('job-summary/:schoolId')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get count of job applications by status' })
  @ApiParam({ name: 'schoolId', type: 'string', format: 'uuid' })
  async getSchoolJobNoticeStatusSummary(
    @Param('schoolId', new ParseUUIDPipe()) schoolId: string,
  ): Promise<ResponseDto<Record<SituationEnum, number>>> {
    try {
      const summary = await this.service.countSchoolJobNoticeByStatus(schoolId);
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

  @Post('check-school')
  async schoolExist(
    @Body() body: SchoolCheckDto,
  ): Promise<ResponseDto<{ exists: boolean }>> {
    try {
      const exists = await this.service.schoolExists(body.school_name);
      return generateSuccessResponse(
        this.i18n,
        exists ? 'user.messages.schoolExists' : 'user.messages.schoolAvailable',
        { exists },
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.checkFailed',
      );
    }
  }

  @Post()
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'images', maxCount: 10 }], {
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
    }),
  )
  @ApiOperation({ summary: 'Create a new school' })
  async create(
    @Body() dto: SchoolInputDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      images?: File[];
    },
    @CurrentUser() user: User,
  ): Promise<ResponseDto<SchoolOutputDto>> {
    try {
      const school = await this.service.create(dto, files, user.id);
      return generateSuccessResponse(
        this.i18n,
        'school.messages.createSuccess',
        school,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'school.messages.createFailed',
      );
    }
  }

  @Patch(':id')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update an existing school' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SchoolUpdateDto,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<SchoolOutputDto>> {
    try {
      const school = await this.service.update(id, dto);
      return generateSuccessResponse(
        this.i18n,
        'school.messages.updateSuccess',
        school,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'school.messages.updateFailed',
      );
    }
  }

  @Patch(':id/partial')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'images', maxCount: 10 }], {
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
    }),
  )
  @ApiOperation({ summary: 'Partially update a school' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async partialUpdateSchool(
    @Param('id') id: string,
    @Body() dto: PartialUpdateSchoolDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      images: File[];
    },
  ): Promise<SchoolOutputDto> {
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
  @ApiOperation({ summary: 'Delete a school' })
  @ApiParam({ name: 'id', required: true })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.remove(id);
      return generateSuccessResponse(
        this.i18n,
        'school.messages.deleteSuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'school.messages.deleteFailed',
      );
    }
  }
}
