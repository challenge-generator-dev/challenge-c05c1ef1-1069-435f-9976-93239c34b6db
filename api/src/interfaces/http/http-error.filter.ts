import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { InvalidOrderEventError as OrderEventValidationError } from '../../domain/order-event.errors';
import { KafkaPublishError } from '../../infrastructure/kafka/kafka-producer.errors';

interface ValidationFailure {
  readonly name?: string;
  readonly message?: string;
  readonly code?: unknown;
  readonly field?: unknown;
}

type UnknownRecord = Record<string, unknown>;

const KAFKA_NETWORK_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EHOSTUNREACH',
  'EPIPE',
]);

const SENSITIVE_RESPONSE_KEYS = new Set([
  'stack',
  'trace',
  'cause',
  'context',
]);

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function httpErrorName(status: number): string {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return 'Bad Request';
    case HttpStatus.UNAUTHORIZED:
      return 'Unauthorized';
    case HttpStatus.FORBIDDEN:
      return 'Forbidden';
    case HttpStatus.NOT_FOUND:
      return 'Not Found';
    case HttpStatus.CONFLICT:
      return 'Conflict';
    case HttpStatus.UNPROCESSABLE_ENTITY:
      return 'Unprocessable Entity';
    case HttpStatus.TOO_MANY_REQUESTS:
      return 'Too Many Requests';
    case HttpStatus.SERVICE_UNAVAILABLE:
      return 'Service Unavailable';
    default:
      return status >= 500 ? 'Internal Server Error' : 'Error';
  }
}

function normalizeMessage(value: unknown): string | string[] | undefined {
  if (typeof value === 'string') {
    return value;
  }

  if (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((entry) => typeof entry === 'string')
  ) {
    return value as string[];
  }

  return undefined;
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();
    const path = request?.originalUrl ?? request?.url ?? '';

    if (response.headersSent) {
      return;
    }

    if (this.isValidationFailure(exception)) {
      response
        .status(HttpStatus.BAD_REQUEST)
        .json(this.validationBody(exception, path));
      return;
    }

    if (this.isKafkaFailure(exception)) {
      this.logger.warn(
        `Kafka is unavailable while handling ${path}: ${describeError(exception)}`,
      );
      response
        .status(HttpStatus.SERVICE_UNAVAILABLE)
        .json(this.kafkaUnavailableBody(path));
      return;
    }

    if (exception instanceof HttpException) {
      this.handleHttpException(exception, response, path);
      return;
    }

    this.logger.error(
      `Unhandled error while processing ${path}: ${describeError(exception)}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
      timestamp: new Date().toISOString(),
      path,
    });
  }

  private isValidationFailure(
    exception: unknown,
  ): exception is ValidationFailure {
    if (exception instanceof OrderEventValidationError) {
      return true;
    }

    if (!isRecord(exception)) {
      return false;
    }

    return (
      exception.name === 'OrderEventValidationError' ||
      exception.name === 'InvalidOrderEventError'
    );
  }

  private isKafkaFailure(exception: unknown, depth = 0): boolean {
    if (exception instanceof KafkaPublishError) {
      return true;
    }

    if (!isRecord(exception) || depth > 3) {
      return false;
    }

    const name =
      typeof exception.name === 'string' ? exception.name : '';
    const code =
      typeof exception.code === 'string' ? exception.code : '';
    const message =
      typeof exception.message === 'string' ? exception.message : '';

    if (
      name === 'KafkaPublishError' ||
      name.startsWith('KafkaJS') ||
      name.startsWith('Kafka') ||
      code.startsWith('KAFKA_') ||
      KAFKA_NETWORK_CODES.has(code) ||
      /kafka|broker.*(unavailable|timeout|refused)/i.test(message)
    ) {
      return true;
    }

    const cause = exception.cause;
    if (cause !== undefined && cause !== exception) {
      return this.isKafkaFailure(cause, depth + 1);
    }

    return false;
  }

  private validationBody(
    error: ValidationFailure,
    path: string,
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      code:
        typeof error.code === 'string'
          ? error.code
          : 'INVALID_ORDER_EVENT',
      message:
        typeof error.message === 'string' && error.message.length > 0
          ? error.message
          : 'The order event is invalid.',
      timestamp: new Date().toISOString(),
      path,
    };

    if (typeof error.field === 'string') {
      body.field = error.field;
    }

    return body;
  }

  private kafkaUnavailableBody(path: string): Record<string, unknown> {
    return {
      statusCode: HttpStatus.SERVICE_UNAVAILABLE,
      error: 'Service Unavailable',
      code: 'KAFKA_UNAVAILABLE',
      message:
        'Event streaming is temporarily unavailable. Please retry later.',
      timestamp: new Date().toISOString(),
      path,
    };
  }

  private handleHttpException(
    exception: HttpException,
    response: Response,
    path: string,
  ): void {
    const status = exception.getStatus();
    const payload = exception.getResponse();

    if (status >= 500) {
      this.logger.error(
        `HTTP ${status} while processing ${path}: ${exception.message}`,
        exception.stack,
      );

      response.status(status).json({
        statusCode: status,
        error: httpErrorName(status),
        message:
          status === HttpStatus.SERVICE_UNAVAILABLE
            ? 'The service is temporarily unavailable. Please retry later.'
            : 'An unexpected error occurred.',
        timestamp: new Date().toISOString(),
        path,
      });
      return;
    }

    response
      .status(status)
      .json(this.httpClientErrorBody(status, payload, path));
  }

  private httpClientErrorBody(
    status: number,
    payload: unknown,
    path: string,
  ): Record<string, unknown> {
    if (typeof payload === 'string') {
      return {
        statusCode: status,
        error: httpErrorName(status),
        message: payload,
        timestamp: new Date().toISOString(),
        path,
      };
    }

    if (isRecord(payload)) {
      const safePayload: UnknownRecord = {};

      for (const [key, value] of Object.entries(payload)) {
        if (!SENSITIVE_RESPONSE_KEYS.has(key)) {
          safePayload[key] = value;
        }
      }

      return {
        ...safePayload,
        statusCode: status,
        error:
          typeof safePayload.error === 'string'
            ? safePayload.error
            : httpErrorName(status),
        message:
          normalizeMessage(safePayload.message) ?? httpErrorName(status),
        timestamp: new Date().toISOString(),
        path,
      };
    }

    return {
      statusCode: status,
      error: httpErrorName(status),
      message: httpErrorName(status),
      timestamp: new Date().toISOString(),
      path,
    };
  }
}

export {
  HttpErrorFilter as AllExceptionsFilter,
  HttpErrorFilter as GlobalExceptionFilter,
  HttpErrorFilter as GlobalHttpExceptionFilter,
};