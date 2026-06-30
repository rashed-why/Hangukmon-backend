import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { CustomValidationPipe } from './modules/common/pipes/validation.pipe';
import secretsLoader from './modules/config/services/secrets.loader';
import { I18nService } from 'nestjs-i18n';
import { GlobalHttpExceptionFilter } from './modules/common/filters/http-exception.filter';

async function bootstrap() {
  const secrets = await secretsLoader();
  for (const [key, value] of Object.entries(secrets)) {
    if (value !== undefined) {
      process.env[key] = value;
    }
  }

  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');

  const i18n = app.get<I18nService<Record<string, unknown>>>(I18nService);

  // Use CustomValidationPipe globally
  app.useGlobalPipes(new CustomValidationPipe(i18n));

  app.useGlobalFilters(new GlobalHttpExceptionFilter(i18n));

  const config = new DocumentBuilder()
    .setTitle('HANGUKMON API')
    .setDescription('API documentation for MOP Backend Kit')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(Number(process.env.APP_PORT) || 4000);
}
bootstrap();
