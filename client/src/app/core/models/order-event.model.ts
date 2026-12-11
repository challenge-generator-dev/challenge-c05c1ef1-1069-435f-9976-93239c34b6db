/**
 * Estados posibles del ciclo de vida de una orden en el stream en vivo.
 */
export type OrderStatus =
  | 'CREATED'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

/** Catálogo cerrado de estados válidos para un evento de orden. */
export const ORDER_STATUSES: readonly OrderStatus[] = [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

/** Estados a partir de los cuales la orden ya no admite transiciones. */
export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = ['DELIVERED', 'CANCELLED'];

/**
 * Evento de pedido recibido desde el stream SSE del backend.
 * `occurredAt` viaja como fecha ISO-8601 en UTC.
 */
export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

/** Type guard de estados: descarta valores que no pertenecen al catálogo. */
export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

/** Indica si la orden alcanzó un estado terminal. */
export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return (TERMINAL_ORDER_STATUSES as readonly string[]).includes(status);
}

/**
 * Valida un payload desconocido antes de construir un OrderEvent.
 * El adaptador SSE usa esta guarda: un payload inválido nunca modifica el store.
 */
export function isOrderEvent(value: unknown): value is OrderEvent {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['eventId'] === 'string' &&
    candidate['eventId'].length > 0 &&
    typeof candidate['orderId'] === 'string' &&
    candidate['orderId'].length > 0 &&
    isOrderStatus(candidate['status']) &&
    typeof candidate['occurredAt'] === 'string' &&
    !Number.isNaN(Date.parse(candidate['occurredAt']))
  );
}