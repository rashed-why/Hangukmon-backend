import { Injectable, PipeTransform } from '@nestjs/common';
import { File } from 'multer';


@Injectable()
export class FilenameDecodePipe implements PipeTransform {

  transform(value: File | File[] | Record<string, File[]>) {
    if (!value) return value;

    if (Array.isArray(value)) {
      for (const file of value) {
        this.decode(file);
      }
    } else if ('fieldname' in value) {
      // single file
      this.decode(value);
    } else {
      // object of arrays (FileFieldsInterceptor)
      for (const key in value) {
        for (const file of value[key]) {
          this.decode(file);
        }
      }
    }

    return value;
  }

  private decode(file: File) {
    if (file?.originalname) {
      file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
    }
  }
}
