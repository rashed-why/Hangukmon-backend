// src/modules/config/services/secrets.service.ts
import { NotFoundException } from '@nestjs/common';

import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from '@aws-sdk/client-secrets-manager';
import { fromIni } from '@aws-sdk/credential-provider-ini';

export class SecretsService {
  private static cachedSecrets: Record<string, any>;

  static async getSecrets(secretId: string): Promise<Record<string, any>> {
    if (this.cachedSecrets) return this.cachedSecrets;

    const client = new SecretsManagerClient({
      region: process.env.AWS_NORTH_REGION_2,
    });

    const command = new GetSecretValueCommand({ SecretId: secretId });
    const response = await client.send(command);

    if (!response.SecretString)
      throw new NotFoundException('No secret string found from AWS');
    this.cachedSecrets = JSON.parse(response.SecretString);
    return this.cachedSecrets;
  }
}
