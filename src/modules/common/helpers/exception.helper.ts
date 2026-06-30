import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { generateErrorResponse } from '../../common/helpers/response.helper';

export function handleStandardException(
  error: any,
  i18n: I18nService,
  fallbackKey: string,
) {
  if (
    error instanceof ForbiddenException ||
    error instanceof UnauthorizedException ||
    error instanceof NotFoundException ||
    error instanceof BadRequestException ||
    error instanceof ConflictException
  ) {
    throw error;
  }
  return generateErrorResponse(i18n, fallbackKey);
}
