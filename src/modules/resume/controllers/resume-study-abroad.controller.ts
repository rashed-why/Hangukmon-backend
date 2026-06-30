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
  InternalServerErrorException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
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
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../user/entities/user.entity';
import { SchoolResumeService } from '../services/resume-study-abroad.service';
import { SchoolResumeInputDto } from '../dtos/resume-study-abroad-input.dto';
import { SchoolResumeUpdateDto } from '../dtos/resume-study-abroad-update.dto';
import { SchoolResumeOutputDto } from '../dtos/resume-study-abroad-output.dto';
import { I18nService } from 'nestjs-i18n';
import {
  generateSuccessResponse,
  generateErrorResponse,
} from '../../common/helpers/response.helper';
import { ResponseDto } from '../../common/dtos/response.dto';
import { WithAcceptLanguageHeader } from '../../common/decorators/with-accept-language-header.decorator';
import { FilenameDecodePipe } from '../../common/pipes/filename-decode.pipe';
import { File } from 'multer';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { validateFileSizes } from '../../common/helpers/filesize-validation.helper';

@ApiTags('User School Resume')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('school-resume')
export class SchoolResumeController {
  constructor(
    private readonly service: SchoolResumeService,
    private readonly i18n: I18nService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Fetch current user resume' })
  async getResumes(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<SchoolResumeOutputDto>> {
    try {
      const resume = await this.service.getResume(user.id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.resumeGetSuccess',
        resume,
      );
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof UnauthorizedException ||
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        await this.i18n.t('user.messages.fetchFailed'),
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single resume by ID' })
  @ApiParam({ name: 'id', required: true })
  async getOne(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<SchoolResumeOutputDto>> {
    try {
      const resume = await this.service.getUserResumeById(id, user.id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.resumeGetSuccess',
        resume,
      );
    } catch (error) {
      throw generateErrorResponse(this.i18n, 'user.messages.fetchFailed');
    }
  }

  @Post()
  @ApiOperation({ summary: 'Create a new school resume' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'applicationForAdmission', maxCount: 4 },
      { name: 'selfIntroduction', maxCount: 4 },
      { name: 'academicConsentForm', maxCount: 4 },
      { name: 'proofOfUniversityAttendance', maxCount: 4 },
      { name: 'universityTranscript', maxCount: 4 },
      { name: 'certOfForeignNationalityFather', maxCount: 4 },
      { name: 'highSchoolGraduationCert', maxCount: 4 },
      { name: 'highSchoolTranscript', maxCount: 4 },
      { name: 'certOfForeignNationalityMother', maxCount: 4 },
      { name: 'certOfForeignNationalityApplicant', maxCount: 4 },
      { name: 'certOfFamilyRelationship', maxCount: 4 },
      { name: 'copyOfAlienRegCard', maxCount: 4 },
      { name: 'topikOrEnglishTranscript', maxCount: 4 },
      { name: 'bankStatement', maxCount: 4 },
      { name: 'koreanLangCourseCertAtDomesticUni', maxCount: 4 },
      { name: 'etc', maxCount: 4 },
    ]),
  )
  async createResume(
    @CurrentUser() user: User,
    @Body() dto: SchoolResumeInputDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      [key: string]: File[];
    },
  ): Promise<ResponseDto<SchoolResumeOutputDto>> {
    try {
      await validateFileSizes(files, {
        applicationForAdmission: 100,
        selfIntroduction: 100,
        academicConsentForm: 100,
        proofOfUniversityAttendance: 100,
        universityTranscript: 100,
        certOfForeignNationalityFather: 100,
        highSchoolGraduationCert: 100,
        highSchoolTranscript: 100,
        certOfForeignNationalityMother: 100,
        certOfForeignNationalityApplicant: 100,
        certOfFamilyRelationship: 100,
        copyOfAlienRegCard: 100,
        topikOrEnglishTranscript: 100,
        bankStatement: 100,
        koreanLangCourseCertAtDomesticUni: 100,
        etc: 100,
      });
      const resume = await this.service.createResume(user.id, dto, files);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.resumecreateSuccess',
        resume,
      );
    } catch (error) {
      // throw generateErrorResponse(this.i18n, 'user.messages.createFailed');
      throw handleStandardException(
        error,
        this.i18n,
        'user.messages.createFailed',
      );
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a resume by ID' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiParam({ name: 'id', required: true })
  async updateResume(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: SchoolResumeUpdateDto,
  ): Promise<ResponseDto<SchoolResumeOutputDto>> {
    try {
      const resume = await this.service.updateResume(id, user.id, dto);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.resumeupdateSuccess',
        resume,
      );
    } catch (error) {
      throw generateErrorResponse(this.i18n, 'user.messages.updateFailed');
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a resume by ID' })
  @ApiParam({ name: 'id', required: true })
  async deleteResume(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ): Promise<ResponseDto<null>> {
    try {
      await this.service.deleteResume(id, user.id);
      return generateSuccessResponse(
        this.i18n,
        'user.messages.resumedeleteSuccess',
        null,
      );
    } catch (error) {
      throw generateErrorResponse(this.i18n, 'user.messages.deleteFailed');
    }
  }
}
