import { isTerminalOrderStatus, OrderEvent, OrderStatus } from './order-event.model';
import { OrdersConnectionState } from './orders-live-state.model';

/** Etiquetas textuales de estado para presentación accesible. */
export const ORDER_STATUS_LABELS: Readonly<Record<OrderStatus, string>> = {
  CREATED: 'Creada',
  CONFIRMED: 'Confirmada',
  PREPARING: 'En preparación',
  OUT_FOR_DELIVERY: 'En reparto',
  DELIVERED: 'Entregada',
  CANCELLED: 'Cancelada',
};

/** Etiquetas textuales de la situación de la conexión. */
export const ORDERS_CONNECTION_LABELS: Readonly<Record<OrdersConnectionState, string>> = {
  idle: 'Sin conexión',
  connecting: 'Conectando con el stream de órdenes',
  open: 'Recibiendo órdenes en tiempo real',
  error: 'Conexión interrumpida',
};

/** Fila de presentación de una orden dentro del tablero en vivo. */
export interface OrderLiveItemView {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: OrderStatus;
  readonly statusLabel: string;
  readonly occurredAt: string;
  readonly isTerminal: boolean;
}

/**
 * Modelo de vista consumido por la página de pedidos en vivo.
 * Permite mostrar a la vez el error de conexión y los últimos datos válidos.
 */
export interface OrdersLiveViewModel {
  readonly orders: readonly OrderLiveItemView[];
  readonly connectionState: OrdersConnectionState;
  readonly connectionLabel: string;
  readonly errorMessage: string | null;
  readonly hasConnectionError: boolean;
  readonly isEmpty: boolean;
  readonly lastUpdatedAt: string | null;
}

/** Proyecta un evento de dominio a su representación visual. */
export function toOrderLiveItemView(event: OrderEvent): OrderLiveItemView {
  return {
    orderId: event.orderId,
    eventId: event.eventId,
    status: event.status,
    statusLabel: ORDER_STATUS_LABELS[event.status],
    occurredAt: event.occurredAt,
    isTerminal: isTerminalOrderStatus(event.status),
  };
}