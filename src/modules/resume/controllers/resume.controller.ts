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
import { ResumeService } from '../services/resume.service';
import { ResumeInputDto } from '../dtos/resume-input.dto';
import { ResumeUpdateDto } from '../dtos/resume-update.dto';
import { ResumeOutputDto } from '../dtos/resume-output.dto';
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


@ApiTags('User Resume')
@WithAcceptLanguageHeader()
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('resume')
export class ResumeController {
  constructor(
    private readonly service: ResumeService,
    private readonly i18n: I18nService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Fetch current user resume' })
  async getResumes(
    @CurrentUser() user: User,
  ): Promise<ResponseDto<ResumeOutputDto>> {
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
  ): Promise<ResponseDto<ResumeOutputDto>> {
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
  @ApiOperation({ summary: 'Create a new resume' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'personalResume', maxCount: 10 },
      { name: 'selfIntroduction', maxCount: 10 },
      { name: 'portfolio', maxCount: 10 },
      { name: 'topikOrEnglishTranscript', maxCount: 10 },
      { name: 'relatedQualifications', maxCount: 10 },
      { name: 'koreanLangCourseCertAtDomesticUni', maxCount: 10 },
      { name: 'etc', maxCount: 10 },
    ]),
  )
  async createResume(
    @CurrentUser() user: User,
    @Body() dto: ResumeInputDto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      [key: string]: File[];
    },
  ): Promise<ResponseDto<ResumeOutputDto>> {
    try {
      await validateFileSizes(files, {
        personalResume: 100,
        selfIntroduction: 100,
        portfolio: 100,
        topikOrEnglishTranscript: 100,
        relatedQualifications: 100,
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
    @Body() dto: ResumeUpdateDto,
  ): Promise<ResponseDto<ResumeOutputDto>> {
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
