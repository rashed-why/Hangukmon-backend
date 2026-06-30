import { Module } from '@nestjs/common';
import { CustomValidationPipe } from './pipes/validation.pipe';
import { FilenameDecodePipe } from './pipes/filename-decode.pipe';

@Module({
  providers: [CustomValidationPipe, FilenameDecodePipe],
  exports: [CustomValidationPipe, FilenameDecodePipe],
})
export class CommonModule {}
