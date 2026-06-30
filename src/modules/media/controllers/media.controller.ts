import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Delete,
  Body,
  HttpException,
  HttpStatus,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { MediaUploadService } from '../services/media.services';
import { File } from 'multer';
import { ApiConsumes, ApiBody, ApiOperation } from '@nestjs/swagger';
import { UploadToS3Dto } from '../dtos/media-input.dto';
import { I18nService } from 'nestjs-i18n';
import { generateSuccessResponse } from '../../common/helpers/response.helper';
import { handleStandardException } from '../../common/helpers/exception.helper';
import { FilenameDecodePipe } from '../../common/pipes/filename-decode.pipe';

@Controller('upload')
export class MediaUploadController {
  private readonly name = 'images';
  constructor(
    private readonly mediaUploadService: MediaUploadService,
    private readonly i18n: I18nService,
  ) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  uploadMedia(@UploadedFile(new FilenameDecodePipe()) file: File) {
    if (!file) {
      throw new HttpException(
        'File not found in request',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException(
        `File ${file.originalname} exceeds 5MB limit`,
      );
    }

    return this.mediaUploadService.uploadImage(file, this.name, 'document');
  }

  @Post('media-s3')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiConsumes('multipart/form-data')
  async uploadToS3(
    @Body() dto: UploadToS3Dto,
    @UploadedFiles(new FilenameDecodePipe())
    files: {
      [key: string]: File[];
    },
  ) {
    try {
      const upload = await this.mediaUploadService.uploadMultipleToS3(
        dto,
        files,
      );
      return generateSuccessResponse(
        this.i18n,
        'media.messages.uploadSuccess',
        upload,
      );
    } catch (error) {
      throw handleStandardException(
        error,
        this.i18n,
        'corporate.messages.fetchFailed',
      );
    }
  }

  @Delete('media-s3')
  @ApiOperation({ summary: 'Delete a file from S3 (admin only)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        key: {
          type: 'string',
          example: 'school-notice/document/myfile-123.pdf',
        },
      },
    },
  })
  async deleteFromS3(@Body('key') key: string) {
    if (!key) {
      throw new HttpException('File key is required', HttpStatus.BAD_REQUEST);
    }

    const deleted = await this.mediaUploadService.deleteFromS3(key);

    if (!deleted) {
      throw new HttpException(
        'Failed to delete file',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return {
      message: 'File deleted successfully',
      key,
    };
  }
}
