import { Injectable, BadRequestException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import {
  ValidationPipe as BaseValidationPipe,
  ValidationError,
} from '@nestjs/common';

@Injectable()
export class CustomValidationPipe extends BaseValidationPipe {
  constructor(private readonly i18n: I18nService) {
    super({
      transform: true,
      whitelist: true,
      exceptionFactory: async (errors: ValidationError[] = []) => {
        const translatedMessages: string[] = [];

        for (const error of errors) {
          const fieldName = error.property;
          const constraints = error.constraints || {};
          const contexts = error.contexts || {};

          for (const [constraintKey, rawMessage] of Object.entries(
            constraints,
          )) {
            const isI18nKey = rawMessage.startsWith('common.');
            const translationKey = isI18nKey
              ? rawMessage
              : `common.VALIDATION.${constraintKey.toUpperCase()}`;

            const context = contexts[constraintKey] || {};

            // Step 1: Translate the actual validation message (e.g., "must be less than {{constraint1}}")
            const translatedValidationMessage = await this.i18n.translate(
              translationKey,
              {
                defaultValue: rawMessage,
                args: context,
              },
            );

            // Step 2: Inject it into the full field message
            translatedMessages.push(
              `${fieldName}: ${translatedValidationMessage}`,
            );
          }
        }

        throw new BadRequestException({
          success: false,
          message: await this.i18n.translate('common.VALIDATION_FAILED'),
          data: translatedMessages,
        });
      },
    });
  }
}
