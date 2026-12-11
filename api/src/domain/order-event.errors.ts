export const ORDER_EVENT_VALIDATION_CODES = {
  INVALID_EVENT: 'INVALID_ORDER_EVENT',
  INVALID_PAYLOAD: 'INVALID_ORDER_EVENT_PAYLOAD',
  INVALID_EVENT_ID: 'INVALID_EVENT_ID',
  INVALID_ORDER_ID: 'INVALID_ORDER_ID',
  INVALID_STATUS: 'INVALID_ORDER_STATUS',
  INVALID_OCCURRED_AT: 'INVALID_OCCURRED_AT',
} as const;

export type OrderEventValidationCode =
  (typeof ORDER_EVENT_VALIDATION_CODES)[keyof typeof ORDER_EVENT_VALIDATION_CODES];

export type OrderEventField =
  | 'event'
  | 'eventId'
  | 'orderId'
  | 'status'
  | 'occurredAt';

export interface OrderEventErrorDescription {
  readonly name: string;
  readonly code: OrderEventValidationCode;
  readonly field: OrderEventField;
  readonly message: string;
}

/**
 * Error de dominio para entradas que no pueden convertirse en un OrderEvent.
 * Conserva el campo y el valor original para que los adaptadores puedan
 * registrar el rechazo sin exponer el payload completo en la respuesta HTTP.
 */
export class InvalidOrderEventError extends Error {
  override readonly name = 'InvalidOrderEventError';

  constructor(
    message: string,
    public readonly field: OrderEventField = 'event',
    public readonly value?: unknown,
    public readonly code: OrderEventValidationCode =
      ORDER_EVENT_VALIDATION_CODES.INVALID_EVENT,
  ) {
    super(message);
  }

  describe(): OrderEventErrorDescription {
    return {
      name: this.name,
      code: this.code,
      field: this.field,
      message: this.message,
    };
  }

  toJSON(): OrderEventErrorDescription {
    return this.describe();
  }
}

export {
  InvalidOrderEventError as OrderEventValidationError,
  InvalidOrderEventError as OrderEventError,
  InvalidOrderEventError as OrderEventDomainError,
};

export function isInvalidOrderEventError(
  value: unknown,
): value is InvalidOrderEventError {
  return value instanceof InvalidOrderEventError;
}