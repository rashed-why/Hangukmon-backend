// src/common/helpers/response.helper.ts
import { ResponseDto } from '../dtos/response.dto';
import { I18nService } from 'nestjs-i18n';

export async function generateSuccessResponse<T>(i18n: I18nService, messageKey: string, data: T): Promise<ResponseDto<T>> {
  return {
    success: true,
    message: await i18n.t(messageKey),
    data,
  };
}

export const generateErrorResponse = async (i18n: I18nService, messageKey: string): Promise<ResponseDto<void>> => {
    return {
      success: false,
      message: await i18n.t(messageKey),
    };
}
