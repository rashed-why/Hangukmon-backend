import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  Query,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { UserService } from '../services/user.service';
import { ApplicationService } from '../../application/services/application.service';
import { ResumeService } from '../../resume/services/resume.service';
import { SchoolResumeService } from '../../resume/services/resume-study-abroad.service';
import { UserInput } from '../dtos/user-input.dto';
import { UserOutput, UserOutputSlim } from '../dtos/user-output.dto';
import {
  ApiBearerAuth,
  ApiTags,
  ApiParam,
  ApiQuery,
  ApiOperation,
  ApiConsumes,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { SchoolResumeOutputDto } from '../../resume/dtos/resume-study-abroad-output.dto';
import { SchoolApplicationOutputDto } from '../../application/dtos/school-application-output.dto';
import { JobApplicationOutputDto } from '../../application/dtos/job-application-output.dto';
import { ResumeOutputDto } from '../../resume/dtos/resume-output.dto';
import {
  SchoolMemberOutputDto,
  CorporateMemberOutputDto,
} from '../../user/dtos/member-mgt.dto';
import {
  jobApplicationMgtOutputDto,
  schoolApplicationMgtOutputDto,
} from '../../user/dtos/applications-mgt.dto';
import {
  AdminCorporateNoticeQueryDto,
  AdminSchoolNoticeQueryDto,
} from '../dtos/common-query.dto';
import { CorporateNoticeOutputDto } from '../../corporate/dtos/corporate-notice-output.dto';
import { MixedNoticeOutputDto } from '../../school/dtos/school-notice-output.dto';
import { CorporateNoticeService } from '../../corporate/services/corporate_job_notice.service';
import { SchoolNoticeService } from '../../school/services/school-notice.service';
import {
  buildPaginatedResponse,
  PaginatedResponse,
} from '../../common/helpers/pagination.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { I18nService } from 'nestjs-i18n';
import { MemberMgtQueryDto } from '../dtos/member-query.dto';
import {
  SchoolApplicationStatus,
  JobApplicationStatus,
} from '../../application/enums/application.enum';
import {
  AdminUserBaseUpdate,
  AdminUserBaseInput,
} from '../../common/dtos/user-base-input.dto';
import {
  AdminDto,
  AdminWithdrawMembershipDto,
} from '../../common/dtos/admin.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../user/entities/user.entity';
import { FilenameDecodePipe } from '../../common/pipes/filename-decode.pipe';

@ApiTags('ADMIN')
@WithAcceptLanguageHeader()
@Controller()
@ApiBearerAuth('access-token')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly applicationService: ApplicationService,
    private readonly resumeService: ResumeService,
    private readonly schoolResumeService: SchoolResumeService,
    private readonly corporateNoticeService: CorporateNoticeService,
    private readonly schoolNoticeService: SchoolNoticeService,
    private readonly i18n: I18nService,
  ) {}

  @Get('admin/users')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  @ApiQuery({ name: 'jobStatus', required: false, enum: ['True', 'False'] })
  async findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @Query('jobStatus') jobStatus = null,
    @Query() dto: MemberMgtQueryDto,
  ): Promise<ResponseDto<PaginatedResponse<UserOutputSlim>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [members, total] = await this.userService.findAllSlim(
        dto,
        pageNum,
        limitNum,
        sortBy,
        orderDirection,
        jobStatus,
      );

      const paginatedData = buildPaginatedResponse(
        members,
        total,
        pageNum,
        limitNum,
      );

      return generateSuccessResponse(
        this.i18n,
        'user.messages.getAllSuccess',
        paginatedData,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getAllFailed',
      );
    }
  }

  @Post('admin/self-enable')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async selfEnable(
    @Body() dto: AdminDto,
  ): Promise<ResponseDto<{ success: boolean }>> {
    try {
      const response = await this.userService.selfEnable(dto);
      return generateSuccessResponse(
        this.i18n,
        'admin.messages.selfEnableSuccess',
        response,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'admin.messages.selfEnableFailed',
      );
    }
  }

  @Delete('admin/withdraw-membership')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async withdrawMembership(
    @CurrentUser() user: User,
    @Body() dto: AdminWithdrawMembershipDto,
  ): Promise<ResponseDto<{ success: boolean }>> {
    try {
      const response = await this.userService.withdrawMembership(user.id, dto);
      return generateSuccessResponse(
        this.i18n,
        'admin.messages.withdrawMembershipSuccess',
        response,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'admin.messages.withdrawMembershipFailed',
      );
    }
  }

  @Get('admin/users/:id')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async findOne(@Param('id') id: string): Promise<ResponseDto<UserOutputSlim>> {
    try {
      const user = await this.userService.findOneSlim(id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.getByIdSuccess',
        user,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getByIdFailed',
      );
    }
  }

  @Put('admin/users/:id')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  async adminUpdateUser(
    @Param('id') id: string,
    @Body() userUpdate: AdminUserBaseUpdate,
  ): Promise<ResponseDto<UserOutput>> {
    try {
      const user = await this.userService.adminUpdateUser(id, userUpdate);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.updateSuccess',
        user,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.updateFailed',
      );
    }
  }

  @Post('admin/users')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() userInput: AdminUserBaseInput,
    @UploadedFile(new FilenameDecodePipe()) image: File,
  ): Promise<ResponseDto<UserOutput>> {
    try {
      const user = await this.userService.createNormalMember(userInput, image);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.createSuccess',
        user,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.createFailed',
      );
    }
  }

  @Get('admin/users/me')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getMe(@Req() req): Promise<ResponseDto<UserOutput>> {
    try {
      const user = await this.userService.findById(req.user.id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.getProfileSuccess',
        user,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getProfileFailed',
      );
    }
  }

  @Get('admin/job-applications/:userId')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getUserJobApplications(
    @Param('userId') userId: string,
  ): Promise<ResponseDto<JobApplicationOutputDto[]>> {
    try {
      const jobApps =
        await this.applicationService.findJobApplicationsByUser(userId);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.getJobApplicationsSuccess',
        jobApps,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getJobApplicationsFailed',
      );
    }
  }

  @Get('admin/study-applications/:userId')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getUserStudyApplications(
    @Param('userId') userId: string,
  ): Promise<ResponseDto<SchoolApplicationOutputDto[]>> {
    try {
      const studyApps =
        await this.applicationService.findStudyApplicationsByUser(userId);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.getStudyApplicationsSuccess',
        studyApps,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getStudyApplicationsFailed',
      );
    }
  }

  @Get('admin/job-application/:Id')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getOneJobApplication(
    @Param('Id') Id: string,
  ): Promise<ResponseDto<JobApplicationOutputDto[]>> {
    try {
      const jobApps = await this.applicationService.findOneJob(Id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.getJobApplicationsSuccess',
        jobApps,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getJobApplicationsFailed',
      );
    }
  }

  @Get('admin/study-application/:Id')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getOneStudyApplication(
    @Param('Id') Id: string,
  ): Promise<ResponseDto<SchoolApplicationOutputDto[]>> {
    try {
      const studyApps = await this.applicationService.findOne(Id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.getStudyApplicationsSuccess',
        studyApps,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getStudyApplicationsFailed',
      );
    }
  }

  @Get('admin/resume/:userId')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getUserJobResume(
    @Param('userId') userId: string,
  ): Promise<ResponseDto<ResumeOutputDto>> {
    try {
      const resume = await this.resumeService.findJobResumeByUser(userId);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.getJobResumeSuccess',
        resume,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getJobResumeFailed',
      );
    }
  }

  @Get('admin/school-resume/:userId')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getUserStudyResume(
    @Param('userId') userId: string,
  ): Promise<ResponseDto<SchoolResumeOutputDto>> {
    try {
      const resume =
        await this.schoolResumeService.findStudyResumeByUser(userId);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.getStudyResumeSuccess',
        resume,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getStudyResumeFailed',
      );
    }
  }

  @Get('admin/university-member-management')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({
    summary: 'Fetch paginated and sortable university members',
  })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async UniversityMemberMgt(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @Query() dto: MemberMgtQueryDto,
  ): Promise<ResponseDto<PaginatedResponse<SchoolMemberOutputDto>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [members, total] = await this.userService.UniversityMemberMgt(
        dto,
        pageNum,
        limitNum,
        sortBy,
        orderDirection,
      );

      const paginatedData = buildPaginatedResponse(
        members,
        total,
        pageNum,
        limitNum,
      );

      return generateSuccessResponse(
        this.i18n,
        'user.messages.getMemberSuccess',
        paginatedData,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getMemberFailed',
      );
    }
  }

  @Get('admin/corporate-member-management')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({
    summary: 'Fetch paginated and sortable university members',
  })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async CorporateMemberMgt(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @Query() dto: MemberMgtQueryDto,
  ): Promise<ResponseDto<PaginatedResponse<CorporateMemberOutputDto>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [members, total] = await this.userService.CorporateMemberMgt(
        dto,
        pageNum,
        limitNum,
        sortBy,
        orderDirection,
      );

      const paginatedData = buildPaginatedResponse(
        members,
        total,
        pageNum,
        limitNum,
      );

      return generateSuccessResponse(
        this.i18n,
        'user.messages.getMemberSuccess',
        paginatedData,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.getMemberFailed',
      );
    }
  }

  @Get('admin/job-notice-management')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({
    summary: 'Fetch paginated, filtered, and sortable job notices',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async findAllJobNotices(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @Query() filters: AdminCorporateNoticeQueryDto,
  ): Promise<ResponseDto<PaginatedResponse<CorporateNoticeOutputDto>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [notices, total] =
        await this.corporateNoticeService.findAllCorporateNotices(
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

  @Get('admin/school-notice-management')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({
    summary: 'Fetch paginated, filtered, and sortable job notices',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async findAllSchoolNotices(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
    @Query() filters: AdminSchoolNoticeQueryDto,
  ): Promise<ResponseDto<PaginatedResponse<MixedNoticeOutputDto>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [notices, total] =
        await this.schoolNoticeService.findAllSchoolNotices(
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

  @Get('admin/job/status-summary/:noticeId')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Get count of job applications by Id' })
  async getJobApplicationStatusSummary(
    @Param('noticeId') noticeId: string,
  ): Promise<ResponseDto<Record<JobApplicationStatus, number>>> {
    try {
      const summary =
        await this.applicationService.countJobApplicationsByNoticeId(noticeId);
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

  @Get('admin/school/status-summary/:noticeId')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Get count of school applications by Id' })
  async getSchoolApplicationStatusSummary(
    @Param('noticeId') noticeId: string,
  ): Promise<ResponseDto<Record<SchoolApplicationStatus, number>>> {
    try {
      const summary =
        await this.applicationService.countSchoolApplicationsByNoticeId(
          noticeId,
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

  @Get('admin/job/user-status-summary/:userId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get count of user job applications by status' })
  async getUserJobApplicationStatusSummary(
    @Param('userId') userId: string,
  ): Promise<ResponseDto<Record<JobApplicationStatus, number>>> {
    try {
      const summary =
        await this.applicationService.countJobApplicationsByStatus(userId);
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

  @Get('admin/school/user-status-summary/:userId')
  @ApiOperation({ summary: 'Get count of user school applications by status' })
  async getUserSchoolApplicationStatusSummary(
    @Param('userId') userId: string,
  ): Promise<ResponseDto<Record<SchoolApplicationStatus, number>>> {
    try {
      const summary =
        await this.applicationService.countSchoolApplicationsByStatus(userId);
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

  @Get('admin/job-applications/notice/:noticeId')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'fetch all job Application by noticeId' })
  @ApiParam({ name: 'noticeId', type: 'string', format: 'uuid' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async fetchJobApplications(
    @Param('noticeId', ParseUUIDPipe) noticeId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
  ): Promise<ResponseDto<PaginatedResponse<jobApplicationMgtOutputDto>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [applications, total] =
        await this.applicationService.fetchNoticeJobApplications(
          noticeId,
          pageNum,
          limitNum,
          sortBy,
          orderDirection,
        );

      const paginatedData = buildPaginatedResponse(
        applications,
        total,
        pageNum,
        limitNum,
      );

      return generateSuccessResponse(
        this.i18n,
        'application.messages.applySuccess',
        paginatedData,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.applyFailed',
      );
    }
  }

  @Get('admin/study-applications/notice/:noticeId')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'fetch all study Application by noticeId' })
  @ApiParam({ name: 'noticeId', type: 'string', format: 'uuid' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async fetchSchoolApplications(
    @Param('noticeId', ParseUUIDPipe) noticeId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder = 'DESC',
  ): Promise<ResponseDto<PaginatedResponse<schoolApplicationMgtOutputDto>>> {
    try {
      const pageNum = Math.max(parseInt(page, 10) || 1, 1);
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
      const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const [applications, total] =
        await this.applicationService.fetchNoticeSchoolApplications(
          noticeId,
          pageNum,
          limitNum,
          sortBy,
          orderDirection,
        );

      const paginatedData = buildPaginatedResponse(
        applications,
        total,
        pageNum,
        limitNum,
      );

      return generateSuccessResponse(
        this.i18n,
        'application.messages.applySuccess',
        paginatedData,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'application.messages.applyFailed',
      );
    }
  }

  @Delete('admin/users/:id')
  @Roles('ADMIN', 'COMPANY', 'SCHOOL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async delete(@Param('id') id: string): Promise<ResponseDto<void>> {
    try {
      await this.userService.delete(id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.deleteSuccess',
        undefined,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.deleteFailed',
      );
    }
  }
}
