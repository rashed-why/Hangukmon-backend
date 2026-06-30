import { DataSource } from 'typeorm';
import secretsLoader from './src/modules/config/services/secrets.loader';
import { ENTITIES, migrationPathCli } from './constants';
import { config } from 'dotenv';

config();

let AppDataSource: DataSource;

const isLocal = process.env.APP_ENV === 'local';

const setup = async () => {
  const start = Date.now(); // start timer
  if (!isLocal) {
    const secrets = await secretsLoader();

    for (const [key, value] of Object.entries(secrets)) {
      if (value !== undefined) {
        process.env[key] = value;
      }
    }
  }

  AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: ENTITIES,
    migrations: [migrationPathCli],
    synchronize: false,
    ssl: isLocal
      ? false
      : {
          rejectUnauthorized: false,
        },
  });
  const end = Date.now(); // end timer
  console.log(`⏱️ DataSource setup took ${end - start}ms`);
  return AppDataSource;
};

export default setup();
