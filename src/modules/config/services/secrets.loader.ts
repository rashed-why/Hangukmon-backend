// src/config/secrets.loader.ts
import { SecretsService } from './secrets.service';

export default async (): Promise<Record<string, string>> => {
  if (process.env.APP_ENV === 'local') {
    return {}; // do nothing, rely on process.env
  }

  const secrets = await SecretsService.getSecrets(
    `hangukmon-backend-${process.env.APP_ENV}`,
  );
  return secrets;
};
