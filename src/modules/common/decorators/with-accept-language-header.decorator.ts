// src/common/decorators/with-accept-language-header.decorator.ts
import { applyDecorators } from '@nestjs/common';
import { ApiHeader } from '@nestjs/swagger';

export function WithAcceptLanguageHeader() {
  return applyDecorators(
    ApiHeader({
      name: 'Accept-Language',
      required: false,
      description: 'Set the language for translations (e.g., en, ko, vi, mn)',
      schema: { type: 'string', default: 'en' },
    }),
  );
}
