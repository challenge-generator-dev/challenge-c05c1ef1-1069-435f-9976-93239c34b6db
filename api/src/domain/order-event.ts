import {
  InvalidOrderEventError,
  ORDER_EVENT_VALIDATION_CODES,
  type OrderEventField,
  type OrderEventValidationCode,
} from './order-event.errors';

export const OrderStatus = {
  CREATED: 'CREATED',
  CONFIRMED: 'CONFIRMED',
  PREPARING: 'PREPARING',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];
export type OrderEventStatus = OrderStatus;

export const ORDER_STATUSES = [
  OrderStatus.CREATED,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
] as const;

export const ORDER_EVENT_STATUSES = ORDER_STATUSES;

export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

/**
 * Forma de entrada aceptada por el caso de uso. El estado todavía se valida
 * como texto porque puede provenir de HTTP o de un payload JSON de Kafka.
 */
export interface OrderEventInput {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt: string;
}

export interface OrderEventCandidate {
  readonly eventId: unknown;
  readonly orderId: unknown;
  readonly status: unknown;
  readonly occurredAt: unknown;
}

export type OrderEventPayload = OrderEvent;

const ISO_UTC_DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?Z$/;

function reject(
  code: OrderEventValidationCode,
  field: OrderEventField,
  message: string,
  value?: unknown,
): never {
  throw new InvalidOrderEventError(message, field, value, code);
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

function isValidUtcIsoDateTime(value: string): boolean {
  if (!ISO_UTC_DATE_TIME.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) {
    return false;
  }

  // La comparación con la forma canónica descarta fechas normalizadas por
  // Date.parse, por ejemplo un 30 de febrero que el motor convertiría a marzo.
  return new Date(timestamp).toISOString().slice(0, 19) === value.slice(0, 19);
}

function readRequiredIdentifier(
  payload: Record<string, unknown>,
  field: 'eventId' | 'orderId',
): string {
  const value = payload[field];

  if (typeof value !== 'string' || value.trim().length === 0) {
    const code =
      field === 'eventId'
        ? ORDER_EVENT_VALIDATION_CODES.INVALID_EVENT_ID
        : ORDER_EVENT_VALIDATION_CODES.INVALID_ORDER_ID;

    return reject(
      code,
      field,
      `${field} must be a non-empty string`,
      value,
    );
  }

  return value;
}

function readOrderStatus(payload: Record<string, unknown>): OrderStatus {
  const value = payload.status;

  if (!isOrderStatus(value)) {
    return reject(
      ORDER_EVENT_VALIDATION_CODES.INVALID_STATUS,
      'status',
      `status must be one of: ${ORDER_STATUSES.join(', ')}`,
      value,
    );
  }

  return value;
}

function readOccurredAt(payload: Record<string, unknown>): string {
  const value = payload.occurredAt;

  if (typeof value !== 'string' || !isValidUtcIsoDateTime(value)) {
    return reject(
      ORDER_EVENT_VALIDATION_CODES.INVALID_OCCURRED_AT,
      'occurredAt',
      'occurredAt must be a valid ISO-8601 UTC date-time ending in Z',
      value,
    );
  }

  return value;
}

/**
 * Convierte una entrada no confiable en el contrato de dominio. Se usa tanto
 * en el borde HTTP como antes de entregar un mensaje consumido al núcleo.
 */
export function parseOrderEvent(input: unknown): OrderEvent {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return reject(
      ORDER_EVENT_VALIDATION_CODES.INVALID_PAYLOAD,
      'event',
      'The order event payload must be a JSON object',
      input,
    );
  }

  const payload = input as Record<string, unknown>;

  return Object.freeze({
    eventId: readRequiredIdentifier(payload, 'eventId'),
    orderId: readRequiredIdentifier(payload, 'orderId'),
    status: readOrderStatus(payload),
    occurredAt: readOccurredAt(payload),
  });
}

export const createOrderEvent = parseOrderEvent;
export const validateOrderEvent = parseOrderEvent;
export const toOrderEvent = parseOrderEvent;

export function isOrderEvent(value: unknown): value is OrderEvent {
  try {
    parseOrderEvent(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * La clave de partición mantiene juntos los eventos de una misma orden.
 */
export function orderEventPartitionKey(
  event: Pick<OrderEvent, 'orderId'>,
): string {
  return event.orderId;
}