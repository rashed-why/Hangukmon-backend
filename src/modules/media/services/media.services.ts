// image-upload.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { promises as fsPromises } from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { File as MulterFile } from 'multer';
import slugify from 'slugify';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { fromIni } from '@aws-sdk/credential-provider-ini';
import { UploadToS3Dto } from '../dtos/media-input.dto';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class MediaUploadService {
  private readonly uploadFolder = './uploads';
  private s3Client: S3Client;
  private s3Bucket: string;

  constructor(private readonly i18n: I18nService) {
    // Ensure the upload folder exis
    fsPromises.mkdir(this.uploadFolder, { recursive: true }).catch(() => {});
  }

  async onModuleInit() {
    const ENV = process.env.APP_ENV || 'local';

    if (ENV === 'local') {
      this.s3Client = new S3Client({
        region: process.env.AWS_NORTH_REGION_2,
        credentials: fromIni({ profile: 'pipeline' }),
      });
      this.s3Bucket =
        process.env.AWS_BUCKET_NAME ?? 'dev-hangukmon-static-content';
    } else {
      this.s3Client = new S3Client({
        region: process.env.AWS_NORTH_REGION_2,
      });
      this.s3Bucket =
        process.env.AWS_BUCKET_NAME ?? 'dev-hangukmon-static-content';
    }
  }

  async uploadImage(
    file: MulterFile,
    moduleDir: string,
    type: 'image' | 'document',
  ): Promise<string> {
    if (!file || !file.buffer || !file.originalname) {
      throw new BadRequestException(await this.i18n.t('common.media.invalidFileProvided'));
    }
    const extension = path.extname(file.originalname).toLowerCase();

    const allowedExtensions = {
      image: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'],
      document: [
        '.png',
        '.jpg',
        '.jpeg',
        '.gif',
        '.webp',
        '.svg',
        '.zip',
        '.pdf',
        '.doc',
        '.docx',
        '.hwp',
        '.txt',
        '.xls',
        '.xlsx',
        '.ppt',
        '.pptx',
      ],
    };

    const validExtensions = allowedExtensions[type];

    if (!validExtensions.includes(extension)) {
      throw new BadRequestException(
        await this.i18n.t('common.media.unsupportedFileType', { args: { type, validExtensions: validExtensions.join(', ') } }),
      );
    }

    const baseName = path.basename(file.originalname, extension);

    const safeFileName =
      baseName
        .normalize('NFC') // 1. normalize Unicode
        .replace(/[\s-]+/g, '_')
        .replace(/[^\p{Letter}\p{Number}_]+/gu, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '');

    // const filename = `${uuidv4()}${extension}`;
    const modulePath = path.join(this.uploadFolder, moduleDir);

    // Ensure the module-specific folder exists
    await fsPromises.mkdir(modulePath, { recursive: true });

    const savePath = path.join(modulePath, safeFileName);

    // Write buffer to disk
    await fsPromises.writeFile(savePath, file.buffer);

    return path.join(moduleDir, safeFileName);
  }

  async uploadMultipleToS3(
    dto: UploadToS3Dto,
    files: { [key: string]: File[] },
  ) {
    if (!Array.isArray(files) || files.length === 0) return [];

    const uploadedUrls = await Promise.all(
      files.map((file) => this.uploadToS3(file, dto.entity, dto.type)),
    );

    return uploadedUrls;
  }

  async uploadToS3(
    file: MulterFile,
    moduleDir: string,
    type: 'image' | 'document',
  ): Promise<string> {
    try {
      if (!file || !file.buffer || !file.originalname) {
        throw new BadRequestException(await this.i18n.t('common.media.invalidFileProvided'));
      }

      const extension = path.extname(file.originalname).toLowerCase();

      const allowedExtensions = {
        image: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'],
        document: [
          '.png',
          '.jpg',
          '.jpeg',
          '.gif',
          '.webp',
          '.svg',
          '.zip',
          '.pdf',
          '.doc',
          '.docx',
          '.hwp',
          '.txt',
          '.xls',
          '.xlsx',
          '.ppt',
          '.pptx',
        ],
      };

      const validExtensions = allowedExtensions[type];

      if (!validExtensions.includes(extension)) {
        throw new BadRequestException(
          await this.i18n.t('common.media.unsupportedFileType', { args: { type, validExtensions: validExtensions.join(', ') } }),
        );
      }

      // const key = `${moduleDir}/${uuidv4()}${extension}`;

      const baseName = path.basename(file.originalname, extension);

      const safeFileName =
        baseName
          .normalize('NFC') // 1. normalize Unicode
          .replace(/[\s-]+/g, '_')
          .replace(/[^\p{Letter}\p{Number}_]+/gu, '_')
          .replace(/_+/g, '_')
          .replace(/^_+|_+$/g, '');

      const timestamp = Date.now();
      const key = `${moduleDir}/${safeFileName}-${timestamp}${extension}`;

      const command = new PutObjectCommand({
        Bucket: this.s3Bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      });

      await this.s3Client.send(command);

      return `https://${this.s3Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    } catch (error) {
      throw error;
    }
  }

  async deleteImage(filename: string): Promise<void> {
    const filePath = path.join(this.uploadFolder, filename);
    try {
      await fsPromises.access(filePath);
      await fsPromises.unlink(filePath);
    } catch (error) {}
  }

  async deleteFromS3(key: string): Promise<boolean> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.s3Bucket,
        Key: key,
      });

      await this.s3Client.send(command);
      return true;
    } catch (error) {
      return false;
    }
  }
}
