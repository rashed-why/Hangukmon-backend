import { UserModule } from './src/modules/user/user.module';
import { ProfileModule } from './src/modules/profile/profile.module';
import { ResumeModule } from './src/modules/resume/resume.module';
import { AuthModule } from './src/modules/auth/auth.module';
import { ConfigurationModule } from './src/modules/config/config.module';
import { AppI18nModule } from './src/modules/i18n/i18n.module';
import { CommonModule } from './src/modules/common/common.module';
import { MediaUploadModule } from './src/modules/media/media.module';
import { SchoolModule } from './src/modules/school/school.module';
import { ChecklistModule } from './src/modules/checklist/checklist.module';
import { ScrapModule } from './src/modules/scrap/scrap.module';
import { ApplicationModule } from './src/modules/application/application.module';
import { CorporateModule } from './src/modules/corporate/corporate.module';
import { MemoModule } from './src/modules/memo/memo.module';
import { join } from 'path';

const isCompiled = __dirname.includes('dist');

// For CLI usage (dev or prod)
export const migrationPathCli = isCompiled
  ? join(__dirname, './migrations/postgres/*.js')
  : join(__dirname, './src/migrations/postgres/*.ts');

// For runtime inside NestJS
export const migrationPath = isCompiled
  ? join(__dirname, './migrations/postgres/*.js')
  : join(__dirname, './src/migrations/postgres/*.ts');

export const ENTITIES = isCompiled
  ? [join(__dirname, './src/modules/**/*.entity.js')]
  : [join(__dirname, './src/modules/**/*.entity.ts')];

export const MODULES = [
  AuthModule,
  ProfileModule,
  ResumeModule,
  AppI18nModule,
  CommonModule,
  SchoolModule,
  ApplicationModule,
  CorporateModule,
  ChecklistModule,
  ScrapModule,
  MediaUploadModule,
  MemoModule,
];
