import type { OrderEvent, OrderStatus } from './order-event';

/**
 * Proyección que consume la interfaz: representa el último estado conocido de
 * una orden, no el historial completo de eventos.
 */
export interface OrderState {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

export type OrderStateProjection = OrderState;
export type OrderStateSnapshot = OrderState;

export function projectOrderState(event: OrderEvent): OrderState {
  return Object.freeze({
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    occurredAt: event.occurredAt,
  });
}

export const toOrderState = projectOrderState;
export const buildOrderState = projectOrderState;

/**
 * Compara la recencia de dos proyecciones. El eventId actúa como desempate
 * determinista cuando dos eventos declaran exactamente el mismo instante.
 */
export function compareOrderStateRecency(
  candidate: OrderState,
  current: OrderState,
): number {
  const timestampDifference =
    Date.parse(candidate.occurredAt) - Date.parse(current.occurredAt);

  if (timestampDifference !== 0) {
    return timestampDifference;
  }

  return candidate.eventId.localeCompare(current.eventId);
}

export function isOrderStateNewer(
  candidate: OrderState,
  current: OrderState,
): boolean {
  if (candidate.orderId !== current.orderId) {
    return false;
  }

  return Date.parse(candidate.occurredAt) > Date.parse(current.occurredAt);
}

/**
 * Solo se descartan eventos estrictamente anteriores. Un evento con la misma
 * marca temporal puede ser una corrección publicada después y debe proyectarse.
 */
export function shouldReplaceOrderState(
  current: OrderState | null | undefined,
  candidate: OrderState,
): boolean {
  if (!current) {
    return true;
  }

  if (current.orderId !== candidate.orderId) {
    return false;
  }

  return (
    Date.parse(candidate.occurredAt) >= Date.parse(current.occurredAt)
  );
}

export function isSameOrderState(
  left: OrderState,
  right: OrderState,
): boolean {
  return (
    left.eventId === right.eventId &&
    left.orderId === right.orderId &&
    left.status === right.status &&
    left.occurredAt === right.occurredAt
  );
}