import {
  Controller,
  Body,
  Get,
  Post,
  Patch,
  Delete,
  UseGuards,
  Param,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFiles,
  Query,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiParam,
  ApiConsumes,
  ApiQuery,
} from '@nestjs/swagger';
import {
  AnyFilesInterceptor,
  FileFieldsInterceptor,
} from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { ApplicationService } from '../services/application.service';
import { ApplicationDocumentService } from '../services/application-document.service';
import { SchoolApplicationOutputDto } from '../dtos/school-application-output.dto';
import {
  SchoolApplicationDocumentInputDto,
  UpdateSchoolApplicationStatusDto,
  SchoolApplicationInputDto,
  BulkSchoolApplicationDocumentStatusUpdateDto,
} from '../dtos/school-application-input.dto';
import { SchoolApplicationUpdateDto } from '../dtos/application-update.dto';
import { SchoolApplicationDocumentDto } from '../dtos/school-application-output.dto';
import { User } from '../../user/entities/user.entity';
import { I18nService } from 'nestjs-i18n';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  SchoolApplicationDocumentType,
  SchoolApplicationStatus,
  StudentType,
} from '../enums/application.enum';

import { File as MulterFile } from 'multer';

@ApiTags('School Applications')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('school-applications')
export class SchoolApplicationController {
  constructor(
    private readonly service: ApplicationService,
    private readonly docService: ApplicationDocumentService,
    private readonly i18n: I18nService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Fetch all user school applications' })
  async findAll(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<SchoolApplicationOutputDto[]>> {
    try {
      const schoolApplications = await this.service.findAll(user.id);
      return generateSuccessResponse(
        this.i18n,
        'application.messages.fetchSuccess',
        schoolApplications,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.fetchFailed',
      );
    }
  }

  @Get('school/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Fetch all job applications by schoolId' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findAllBySchoolId(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<SchoolApplicationOutputDto[]>> {
    try {
      const schoolApplications = await this.service.findAllStudyBySchool(id);
      return generateSuccessResponse(
        this.i18n,
        'application.messages.fetchSuccess',
        schoolApplications,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.fetchFailed',
      );
    }
  }

  @Get('history/:userId/:schoolId')
  @ApiOperation({
    summary: 'Fetch all application history of a user on a school',
  })
  @ApiParam({ name: 'userId', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'schoolId', type: 'string', format: 'uuid' })
  async getUserSchoolApplicationHistory(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('schoolId', ParseUUIDPipe) schoolId: string,
  ): Promise<ResponseDto<SchoolApplicationOutputDto[]>> {
    try {
      // Fetch all applications for the school, then filter by userId
      const applications =
        await this.service.findAllApplicationsBySchoolAndUser(schoolId, userId);
      return generateSuccessResponse(
        this.i18n,
        'application.messages.fetchSuccess',
        applications,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.fetchFailed',
      );
    }
  }

  @Get('status-summary')
  @ApiOperation({ summary: 'Get count of school applications by status' })
  async getSchoolApplicationStatusSummary(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<Record<SchoolApplicationStatus, number>>> {
    try {
      const summary = await this.service.countSchoolApplicationsByStatus(
        user.id,
      );
      return generateSuccessResponse(
        this.i18n,
        'application.messages.fetchSuccess',
        summary,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.fetchFailed',
      );
    }
  }

  @Post(':noticeId')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Apply to a school notice' })
  @ApiParam({ name: 'noticeId', type: 'string', format: 'uuid' })
  async applyToSchool(
    @Param('noticeId', ParseUUIDPipe) noticeId: string,
    @Body() dto: SchoolApplicationInputDto,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<SchoolApplicationOutputDto>> {
    try {
      const application = await this.service.apply(user.id, noticeId, dto);
      return generateSuccessResponse(
        this.i18n,
        'application.messages.applySuccess',
        application,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.applyFailed',
      );
    }
  }

  @Delete(':noticeId')
  @ApiOperation({ summary: 'Unapply (remove application) from a school' })
  @ApiParam({ name: 'noticeId', type: 'string', format: 'uuid' })
  async unapplyFromSchool(
    @Param('noticeId', ParseUUIDPipe) noticeId: string,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.unapply(user.id, noticeId);
      return generateSuccessResponse(
        this.i18n,
        'application.messages.unapplySuccess',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.unapplyFailed',
      );
    }
  }

  @Get('documents/:applicationId')
  @ApiConsumes('multipart/form-data')
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'fetch documents from an application',
  })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  async fetchDocuments(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
  ): Promise<ResponseDto<SchoolApplicationDocumentDto[]>> {
    try {
      const docs = await this.docService.fetchSchoolDocuments(applicationId);

      return generateSuccessResponse(
        this.i18n,
        'application.messages.documentFetched',
        docs,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.documentFetchFailed',
      );
    }
  }

  @Patch(':applicationId/documents/status')
  @ApiConsumes('multipart/form-data')
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Update documents status for an application',
  })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async updateDocumentStatus(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
    @Body() dto: BulkSchoolApplicationDocumentStatusUpdateDto,
  ): Promise<ResponseDto<SchoolApplicationDocumentDto[]>> {
    try {
      const updated = await this.docService.updateSchoolDocumentStatus(
        applicationId,
        dto,
      );

      return generateSuccessResponse(
        this.i18n,
        'application.messages.documentUpdated',
        updated,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.documentUpdateFailed',
      );
    }
  }

  @Patch('documents/:applicationId')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload or update a specific document type for an application',
  })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async updateDocuments(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
    @Body() dto: SchoolApplicationDocumentInputDto,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<SchoolApplicationDocumentDto>> {
    try {
      const application = await this.service.findOne(applicationId);
      if (!application) {
        throw new NotFoundException('Application not found');
      }

      const allowedTypes = Object.values(SchoolApplicationDocumentType);
      const additionalDocs = application[0]?.additionalDocuments ?? [];
      let additionalDocNames: any = [];
      if (application[0]?.studentType === StudentType.NEW) {
        additionalDocNames = additionalDocs?.['newStudents']?.map(doc => doc.name);

      } else if (application[0]?.studentType === StudentType.TRANSFER) {
        additionalDocNames = additionalDocs?.['transferStudents']?.map(doc => doc.name);
      }

      if (
        !allowedTypes.includes(dto.documentType as SchoolApplicationDocumentType) &&
        !additionalDocNames.includes(dto.documentType)
      ) {
        throw new BadRequestException('Invalid document type');
      }
      const updated = await this.docService.updateSchoolDocuments(
        applicationId,
        dto,
        user,
      );

      return generateSuccessResponse(
        this.i18n,
        'application.messages.documentUpdated',
        updated,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.documentUpdateFailed',
      );
    }
  }

  @Patch('status/:applicationId')
  @Roles('ADMIN')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Update school application status' })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  async updateSchoolApplicationStatus(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
    @Body() dto: UpdateSchoolApplicationStatusDto,
  ): Promise<ResponseDto<SchoolApplicationOutputDto>> {
    try {
      const updated = await this.service.updateSchoolApplicationStatus(
        applicationId,
        dto.status,
        dto.note ?? '',
      );
      return generateSuccessResponse(
        this.i18n,
        'application.messages.statusUpdateSuccess',
        updated,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.statusUpdateFailed',
      );
    }
  }

  @Delete('documents/:applicationId')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({
    summary: 'Delete a specific file from an application document',
  })
  @ApiQuery({ name: 'documentType', enum: SchoolApplicationDocumentType })
  @ApiQuery({ name: 'fileUrl', type: 'string' })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  async deleteDocumentFile(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
    @Query('documentType') documentType: SchoolApplicationDocumentType,
    @Query('fileUrl') fileUrl: string,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<null>> {
    try {
      await this.docService.deleteSchoolDocumentFile(
        applicationId,
        documentType,
        fileUrl,
        user,
      );
      return generateSuccessResponse(
        this.i18n,
        'application.messages.documentFileDeleted',
        null,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.documentFileDeleteFailed',
      );
    }
  }
}
