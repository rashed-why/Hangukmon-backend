import { BadRequestException } from '@nestjs/common';
import { Express } from 'express';
import { File} from 'multer';
interface FileSizeLimits {
  [key: string]: number; // key is field name
}
export async function validateFileSizes(
  files: Partial<Record<string, File[]>>,
  limits: FileSizeLimits
) {
  for (const field in limits) {
    const maxSize = limits[field];
    const fieldFiles = files[field] ?? [];
    for (const file of fieldFiles) {
      if (file.size > maxSize * 1024 * 1024) {
        throw new BadRequestException(
          `File ${file.originalname} in '${field}' exceeds ${Math.round(maxSize)}MB limit`
        );
      }
    }
  }
}