import {
  InvalidOrderEventError,
} from '../../domain/order-event.errors';
import * as orderEventErrorExports from '../../domain/order-event.errors';
import type {
  OrderEventInput,
  OrderStatus,
} from '../../domain/order-event';

export const ORDER_EVENT_HTTP_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;

export type PublishOrderEventStatus =
  (typeof ORDER_EVENT_HTTP_STATUSES)[number];

/**
 * Contrato HTTP de entrada. El estado viaja como string porque la validación
 * del borde no debe confiar en el tipado estático de un cuerpo JSON externo.
 */
export interface PublishOrderEventRequest {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: PublishOrderEventStatus;
  readonly occurredAt: string;
}

type ValidationErrorConstructor = new (message: string) => Error;

const OrderEventValidationError: ValidationErrorConstructor =
  (
    orderEventErrorExports as unknown as {
      OrderEventValidationError?: ValidationErrorConstructor;
    }
  ).OrderEventValidationError ?? InvalidOrderEventError;

const ISO_UTC_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

export function isOrderEventValidationError(
  error: unknown,
): error is Error {
  return error instanceof OrderEventValidationError;
}

export function isPublishOrderEventStatus(
  value: unknown,
): value is PublishOrderEventStatus {
  return (
    typeof value === 'string' &&
    (ORDER_EVENT_HTTP_STATUSES as readonly string[]).includes(value)
  );
}

export function isPublishOrderEventRequest(
  value: unknown,
): value is PublishOrderEventRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonBlankString(value.eventId) &&
    isNonBlankString(value.orderId) &&
    isPublishOrderEventStatus(value.status) &&
    isUtcIsoDateTime(value.occurredAt)
  );
}

/**
 * Convierte el cuerpo desconocido en la entrada del caso de uso. No crea un
 * evento de dominio: la normalización final y las reglas de negocio pertenecen
 * al núcleo, pero el borde rechaza temprano payloads que no pueden ser válidos.
 */
export function toOrderEventInput(value: unknown): OrderEventInput {
  if (!isRecord(value)) {
    throw new OrderEventValidationError(
      'El cuerpo de la petición debe ser un objeto JSON.',
    );
  }

  const eventId = requireText(value.eventId, 'eventId');
  const orderId = requireText(value.orderId, 'orderId');
  const status = requireStatus(value.status);
  const occurredAt = requireOccurredAt(value.occurredAt);

  return Object.freeze({
    eventId,
    orderId,
    status,
    occurredAt,
  });
}

export const toPublishOrderEventInput = toOrderEventInput;

export function toPublishOrderEventRequest(
  value: unknown,
): PublishOrderEventRequest {
  const input = toOrderEventInput(value);

  return Object.freeze({
    eventId: input.eventId,
    orderId: input.orderId,
    status: input.status as PublishOrderEventStatus,
    occurredAt: input.occurredAt,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function requireText(value: unknown, field: string): string {
  if (!isNonBlankString(value)) {
    throw new OrderEventValidationError(
      `El campo ${field} es obligatorio y debe ser un texto no vacío.`,
    );
  }

  return value.trim();
}

function requireStatus(value: unknown): OrderStatus {
  if (!isPublishOrderEventStatus(value)) {
    throw new OrderEventValidationError(
      `El campo status debe ser uno de: ${ORDER_EVENT_HTTP_STATUSES.join(', ')}.`,
    );
  }

  return value;
}

function requireOccurredAt(value: unknown): string {
  if (!isUtcIsoDateTime(value)) {
    throw new OrderEventValidationError(
      'El campo occurredAt debe ser una fecha ISO-8601 UTC válida.',
    );
  }

  return value;
}

function isUtcIsoDateTime(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_UTC_PATTERN.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);

  if (!Number.isFinite(timestamp)) {
    return false;
  }

  return (
    new Date(timestamp).toISOString().slice(0, 19) === value.slice(0, 19)
  );
}