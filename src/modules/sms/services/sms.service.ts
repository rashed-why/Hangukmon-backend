// src/modules/notification/services/sms.service.ts
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { fromIni } from '@aws-sdk/credential-providers';
import { CredentialsProviderError } from '@aws-sdk/property-provider';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class SmsService {
  private readonly snsClient: SNSClient;

  constructor(private readonly i18n: I18nService) {
    const isLocal = process.env.APP_ENV === 'local';

    const clientConfig: any = {
      region: process.env.AWS_NORTH_REGION_1,
    };

    if (isLocal) {
      clientConfig.credentials = fromIni({
        profile: 'pipeline',
      });
    }

    this.snsClient = new SNSClient(clientConfig);
  }

  async sendSms(phoneNumber: string, message: string): Promise<boolean> {
    try {
      const command = new PublishCommand({
        Message: message,
        PhoneNumber: phoneNumber,
      });

      await this.snsClient.send(command);
      return true;
    } catch (error) {
      if (error.name === 'CredentialsProviderError') {
        throw new BadRequestException(
          await this.i18n.t('common.sms.CredentialsProviderError')
        );
      }

      // Optional: include this to handle other AWS credential errors
      if (error.name === 'UnrecognizedClientException') {
        throw new UnauthorizedException(
          await this.i18n.t('common.sms.UnrecognizedClientException')
        );
      }

      // Fallback: still let service fail gracefully
      throw new BadRequestException(
        await this.i18n.t('common.sms.SendingError')
      );  
      
      return false;
    }
  }
}
