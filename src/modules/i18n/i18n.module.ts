// src/i18n/i18n.module.ts
import { Module } from '@nestjs/common';
import { I18nModule, QueryResolver, AcceptLanguageResolver } from 'nestjs-i18n';
import * as path from 'path';

const isProd = process.env.APP_ENV === 'production';

@Module({
  imports: [
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: isProd
          ? path.join(__dirname, '/locales/') // for production
          : path.join(process.cwd(), 'src/modules/i18n/locales'), // for development
        watch: !isProd, // watch in dev only
      },
      resolvers: [
        { use: QueryResolver, options: ['lang', 'locale'] },
        AcceptLanguageResolver,
      ],
    }),
  ],
})
export class AppI18nModule {}
