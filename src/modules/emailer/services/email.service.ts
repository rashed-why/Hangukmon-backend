import {
  BadRequestException,
  UnauthorizedException,
  Injectable,
} from '@nestjs/common';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { fromIni } from '@aws-sdk/credential-providers';
import { CredentialsProviderError } from '@aws-sdk/property-provider';
import * as fs from 'fs';
import * as path from 'path';
import * as handlebars from 'handlebars';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class EmailService {
  private readonly sesClient: SESClient;

  constructor(private readonly i18n: I18nService) {

    const isLocal = process.env.APP_ENV === 'local';

    const clientConfig: any = {
      region: process.env.AWS_NORTH_REGION_2,
    };

    if (isLocal) {
      clientConfig.credentials = fromIni({
        profile: 'pipeline',
      });
    }

    this.sesClient = new SESClient(clientConfig);
  }

  private async renderTemplate(
    templateName: string,
    variables: Record<string, any>,
  ): Promise<string> {
    try {
      const templatePath = path.join(
        process.cwd(),
        'src/modules/emailer/templates',
        `${templateName}.hbs`,
      );

      const templateSource = fs.readFileSync(templatePath, 'utf8');
      const compiled = handlebars.compile(templateSource);
      return compiled(variables);
    } catch (err) {
      throw err;
    }
  }

  async sendTemplatedEmail(
    to: string,
    subject: string,
    templateName: string,
    variables: Record<string, any>,
  ): Promise<boolean> {
    const htmlBody = await this.renderTemplate(templateName, variables);
    return this.sendEmail(to, subject, htmlBody);
  }

  async sendEmail(
    to: string,
    subject: string,
    htmlBody: string,
  ): Promise<boolean> {
    try {
      const command = new SendEmailCommand({
        Destination: {
          ToAddresses: [to],
        },
        Message: {
          Body: {
            Html: {
              Data: htmlBody,
              Charset: 'UTF-8',
            },
          },
          Subject: {
            Data: subject,
            Charset: 'UTF-8',
          },
        },
        Source: 'no-reply@mufin.lol',
      });

      const response = await this.sesClient.send(command);
      return true;
    } catch (error) {
      if (error.name === 'CredentialsProviderError') {
        throw new BadRequestException(
          await this.i18n.t('common.email.CredentialsProviderError'),
        );
      }

      // Optional: include this to handle other AWS credential errors
      if (error.name === 'UnrecognizedClientException') {
        throw new UnauthorizedException(
          await this.i18n.t('common.email.UnrecognizedClientException'),
        );
      }

      // Fallback: still let service fail gracefully
      throw new BadRequestException(
        `${await this.i18n.t('common.email.SendingError')}: ${error.message || 'Unknown error'}`,
      );
      return false;
    }
  }
}
