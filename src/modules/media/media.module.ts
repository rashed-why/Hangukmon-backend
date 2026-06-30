import { Module } from '@nestjs/common';
import { MediaUploadService } from './services/media.services';
import { MediaUploadController } from './controllers/media.controller';

@Module({
  providers: [MediaUploadService],
  controllers: [MediaUploadController],
  exports: [MediaUploadService],
})
export class MediaUploadModule {}
