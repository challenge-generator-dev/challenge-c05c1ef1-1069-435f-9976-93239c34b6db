import { OrderEvent } from './order-event.model';

/** Situación de la conexión con el stream de eventos. */
export type OrdersConnectionState = 'idle' | 'connecting' | 'open' | 'error';

/** Clasificación del fallo para decidir cómo presentarlo y si admite reintento. */
export type OrdersLiveErrorKind = 'connection' | 'payload' | 'unknown';

/**
 * Fallo conservado por el store. Los datos válidos previos se mantienen:
 * un error de conexión nunca limpia las órdenes ya proyectadas.
 */
export interface OrdersLiveError {
  readonly kind: OrdersLiveErrorKind;
  readonly message: string;
  readonly occurredAt: string;
  readonly retryable: boolean;
}

/**
 * Estado interno de los pedidos en vivo. Las proyecciones se indexan por
 * `orderId` y solo se reemplazan por eventos más recientes.
 */
export interface OrdersLiveState {
  readonly ordersById: Readonly<Record<string, OrderEvent>>;
  readonly connectionState: OrdersConnectionState;
  readonly lastError: OrdersLiveError | null;
  readonly lastEventId: string | null;
  readonly lastEventAt: string | null;
  readonly hasReceivedOrders: boolean;
}

/** Estado inicial antes de abrir la conexión con el backend. */
export function createInitialOrdersLiveState(): OrdersLiveState {
  return {
    ordersById: {},
    connectionState: 'idle',
    lastError: null,
    lastEventId: null,
    lastEventAt: null,
    hasReceivedOrders: false,
  };
}

/**
 * Proyección ordenada de las órdenes conocidas, de la más reciente a la más
 * antigua según `occurredAt`. Ante empate se desempata por `orderId`.
 */
export function selectOrdersByRecency(state: OrdersLiveState): readonly OrderEvent[] {
  return Object.values(state.ordersById).sort((left, right) => {
    const byDate = Date.parse(right.occurredAt) - Date.parse(left.occurredAt);
    return byDate !== 0 ? byDate : left.orderId.localeCompare(right.orderId);
  });
}