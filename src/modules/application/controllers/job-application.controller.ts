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
import {
  JobApplicationDocumentInputDto,
  UpdateJobApplicationStatusDto,
  JobApplicationInputDto,
  BulkJobApplicationDocumentStatusUpdateDto,
} from '../dtos/job-application-input.dto';
import { JobApplicationUpdateDto } from '../dtos/application-update.dto';
import {
  JobApplicationDocumentDto,
  JobApplicationOutputDto,
} from '../dtos/job-application-output.dto';
import { User } from '../../user/entities/user.entity';
import { I18nService } from 'nestjs-i18n';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  JobApplicationDocumentType,
  JobApplicationStatus,
} from '../enums/application.enum';

import { File as MulterFile } from 'multer';

@ApiTags('Coporate Job Applications')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@Controller('job-applications')
export class JobApplicationController {
  constructor(
    private readonly service: ApplicationService,
    private readonly docService: ApplicationDocumentService,
    private readonly i18n: I18nService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Fetch all user job applications' })
  async findAll(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<JobApplicationOutputDto[]>> {
    try {
      const jobApplications = await this.service.findAllJob(user.id);
      return generateSuccessResponse(
        this.i18n,
        'application.messages.fetchSuccess',
        jobApplications,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.fetchFailed',
      );
    }
  }

  @Get('/school/:id')
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Fetch all job applications by schoolId' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findAllBySchoolId(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<JobApplicationOutputDto[]>> {
    try {
      console.log('goint into services from school...');
      const jobApplications = await this.service.findAllJobBySchool(id);
      return generateSuccessResponse(
        this.i18n,
        'application.messages.fetchSuccess',
        jobApplications,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.fetchFailed',
      );
    }
  }

  @Get('/corporate/:id')
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Fetch all job applications by corporateId' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findAllByCorporateId(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseDto<JobApplicationOutputDto[]>> {
    try {
      console.log('goint into services from school...');
      const jobApplications = await this.service.findAllJobByCorporate(id);
      return generateSuccessResponse(
        this.i18n,
        'application.messages.fetchSuccess',
        jobApplications,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.fetchFailed',
      );
    }
  }

  @Get('history/:userId/:corporateId')
  @ApiOperation({
    summary: 'Fetch all application history of a user on an org.',
  })
  @ApiParam({ name: 'userId', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'corporateId', type: 'string', format: 'uuid' })
  async getUserCorporateApplicationHistory(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('corporateId', ParseUUIDPipe) corporateId: string,
  ): Promise<ResponseDto<JobApplicationOutputDto[]>> {
    try {
      // Fetch all applications for the corporate, then filter by userId
      const applications =
        await this.service.findAllApplicationsByCorporateAndUser(
          corporateId,
          userId,
        );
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
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get count of job applications by status' })
  async getJobApplicationStatusSummary(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<Record<JobApplicationStatus, number>>> {
    try {
      const summary = await this.service.countJobApplicationsByStatus(user.id);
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
  @UseGuards(JwtAuthGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Apply to a job notice' })
  @ApiParam({ name: 'noticeId', type: 'string', format: 'uuid' })
  async applyToJob(
    @Param('noticeId', ParseUUIDPipe) noticeId: string,
    @Body() dto: JobApplicationInputDto,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<JobApplicationOutputDto>> {
    try {
      const application = await this.service.applyJob(user.id, noticeId, dto);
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
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Unapply (remove application) from a job' })
  @ApiParam({ name: 'noticeId', type: 'string', format: 'uuid' })
  async unapplyFromJob(
    @Param('noticeId', ParseUUIDPipe) noticeId: string,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.unapplyJob(user.id, noticeId);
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
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'fetch documents from an application',
  })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  async fetchDocuments(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
  ): Promise<ResponseDto<JobApplicationDocumentDto[]>> {
    try {
      const updated = await this.docService.fetchJobDocuments(applicationId);

      return generateSuccessResponse(
        this.i18n,
        'application.messages.documentFetched',
        updated,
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
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Update documents status for an application',
  })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async updateDocumentStatus(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
    @Body() dto: BulkJobApplicationDocumentStatusUpdateDto,
  ): Promise<ResponseDto<JobApplicationDocumentDto[]>> {
    try {
      const updated = await this.docService.updateJobDocumentStatus(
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
  @UseGuards(JwtAuthGuard)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload or update a specific document type for an application',
  })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  @UseInterceptors(AnyFilesInterceptor())
  async updateDocuments(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
    @Body() dto: JobApplicationDocumentInputDto,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<JobApplicationDocumentDto>> {
    try {
      const application = await this.service.findOneJob(applicationId);
      if (!application) {
        throw new NotFoundException('Application not found');
      }

      const allowedTypes = Object.values(JobApplicationDocumentType);
      const additionalDocs = application[0]?.additionalDocuments ?? [];
      const additionalDocNames = additionalDocs.map(doc => doc.name);

      if (
        !allowedTypes.includes(dto.documentType as JobApplicationDocumentType) &&
        !additionalDocNames.includes(dto.documentType)
      ) {
        throw new BadRequestException('Invalid document type');
      }
      const updated = await this.docService.updateJobDocuments(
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
  @UseGuards(JwtAuthGuard)
  @Roles('ADMIN')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({ summary: 'Admin: Update job application status' })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  async updateJobApplicationStatus(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
    @Body() dto: UpdateJobApplicationStatusDto,
  ): Promise<ResponseDto<JobApplicationOutputDto>> {
    try {
      const updated = await this.service.updateJobApplicationStatus(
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
  @UseGuards(JwtAuthGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiOperation({
    summary: 'Delete a specific file from an application document',
  })
  @ApiQuery({ name: 'documentType', enum: JobApplicationDocumentType })
  @ApiQuery({ name: 'fileUrl', type: 'string' })
  @ApiParam({ name: 'applicationId', type: 'string', format: 'uuid' })
  async deleteDocumentFile(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
    @Query('documentType') documentType: JobApplicationDocumentType,
    @Query('fileUrl') fileUrl: string,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<null>> {
    try {
      await this.docService.deleteJobDocumentFile(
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
