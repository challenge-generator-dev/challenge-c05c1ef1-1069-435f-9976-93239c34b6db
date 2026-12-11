import 'reflect-metadata';

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { loadKafkaSettings as loadOrdersKafkaSettings } from './infrastructure/kafka/kafka-settings';
import { HttpErrorFilter } from './interfaces/http/http-error.filter';

const DEFAULT_CORS_ORIGIN = 'http://localhost:4200';

function resolveCorsOrigins(): string[] {
  const configuredOrigins =
    process.env.CORS_ORIGINS ?? process.env.CORS_ORIGIN;

  if (!configuredOrigins) {
    return [DEFAULT_CORS_ORIGIN];
  }

  const origins = configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? origins : [DEFAULT_CORS_ORIGIN];
}

async function bootstrap(): Promise<void> {
  const settings = loadOrdersKafkaSettings(process.env);
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: resolveCorsOrigins(),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Last-Event-ID'],
    credentials: false,
  });

  // El filtro se resuelve desde el módulo para conservar una única instancia
  // durante todo el ciclo de vida de la aplicación.
  app.useGlobalFilters(app.get(HttpErrorFilter));
  app.enableShutdownHooks();

  await app.listen(settings.port, '0.0.0.0');

  new Logger('Bootstrap').log(
    `Orders realtime API listening on port ${settings.port}`,
  );
}

void bootstrap().catch((error: unknown) => {
  const details =
    error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);

  new Logger('Bootstrap').error(
    `Orders realtime API failed to start: ${details}`,
  );
  process.exit(1);
});