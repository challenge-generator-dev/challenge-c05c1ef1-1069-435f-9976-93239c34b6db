import type { OrderState } from '../../domain/order-state';

export type OrderStateObserver = (state: OrderState) => void;
export type OrderStateUnsubscribe = () => void;
export type OrderEventFeedSnapshot = readonly OrderState[];

export interface OrderEventFeedContract {
  /**
   * Devuelve una copia de la proyección actual para inicializar una vista.
   */
  snapshot(): OrderEventFeedSnapshot;

  /**
   * Registra un observador de cambios posteriores y devuelve la operación de
   * cancelación que el adaptador debe ejecutar cuando el cliente se desconecta.
   */
  subscribe(observer: OrderStateObserver): OrderStateUnsubscribe;
}

/**
 * Puerto de consulta del feed en vivo. La instantánea y la suscripción son
 * operaciones separadas para que el borde SSE pueda enviar primero el estado
 * actual y después únicamente los cambios, sin recurrir a polling.
 */
export abstract class OrderEventFeedPort implements OrderEventFeedContract {
  abstract snapshot(): OrderEventFeedSnapshot;

  abstract subscribe(
    observer: OrderStateObserver,
  ): OrderStateUnsubscribe;

  getSnapshot(): OrderEventFeedSnapshot {
    return this.snapshot();
  }

  subscribeToStates(
    observer: OrderStateObserver,
  ): OrderStateUnsubscribe {
    return this.subscribe(observer);
  }
}

export { OrderEventFeedPort as OrderEventFeed };

export type OrderEventFeedObserver = OrderStateObserver;
export type OrderEventFeedSubscription = OrderStateUnsubscribe;
export type OrderStateFeedPort = OrderEventFeedPort;