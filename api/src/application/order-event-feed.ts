import {
  OrderEventFeedPort,
  type OrderEventFeedObserver,
  type OrderEventFeedSnapshot,
  type OrderEventFeedSubscription,
} from './ports/order-event-feed.port';
import { OrderEventHandler } from './ports/order-event-handler.port';
import type { OrderEvent } from '../domain/order-event';
import {
  type OrderState,
  projectOrderState,
  shouldReplaceOrderState,
} from '../domain/order-state';

/**
 * Proyección en memoria del último estado conocido de cada orden.
 *
 * Implementa el puerto de consulta del feed y, además, el contrato de entrada
 * de eventos (handle, handleEvent, handleAll): el consumidor entrega aquí los
 * eventos válidos y los adaptadores SSE consultan la instantánea o se suscriben.
 */
export class OrderEventFeed
  extends OrderEventFeedPort
  implements OrderEventHandler
{
  private readonly statesByOrderId = new Map<string, OrderState>();
  private readonly observers = new Map<number, OrderEventFeedObserver>();
  private nextObserverId = 0;

  snapshot(): OrderEventFeedSnapshot {
    return Object.freeze(Array.from(this.statesByOrderId.values()));
  }

  subscribe(
    observer: OrderEventFeedObserver,
  ): OrderEventFeedSubscription {
    if (typeof observer !== 'function') {
      throw new TypeError(
        'El observador del feed de órdenes debe ser una función.',
      );
    }

    const observerId = this.nextObserverId;
    this.nextObserverId += 1;
    this.observers.set(observerId, observer);

    let active = true;

    return () => {
      if (!active) {
        return;
      }

      active = false;
      this.observers.delete(observerId);
    };
  }

  handle(event: OrderEvent): void {
    const candidate = projectOrderState(event);
    const current = this.statesByOrderId.get(candidate.orderId);

    if (!shouldReplaceOrderState(current, candidate)) {
      return;
    }

    this.statesByOrderId.set(candidate.orderId, candidate);
    this.broadcast(candidate);
  }

  handleEvent(event: OrderEvent): void {
    this.handle(event);
  }

  async handleAll(events: readonly OrderEvent[]): Promise<void> {
    for (const event of events) {
      this.handle(event);
    }
  }

  private broadcast(state: OrderState): void {
    const registeredObservers = Array.from(this.observers.entries());

    for (const [observerId, observer] of registeredObservers) {
      if (!this.observers.has(observerId)) {
        continue;
      }

      this.notifySafely(observer, state);
    }
  }

  private notifySafely(
    observer: OrderEventFeedObserver,
    state: OrderState,
  ): void {
    try {
      const result: unknown = observer(state);

      if (this.isThenable(result)) {
        void Promise.resolve(result).catch(() => undefined);
      }
    } catch {
      // Un observador defectuoso no puede interrumpir la proyección
      // ni impedir que los demás reciban el estado.
    }
  }

  private isThenable(value: unknown): value is PromiseLike<unknown> {
    if (
      (typeof value !== 'object' || value === null) &&
      typeof value !== 'function'
    ) {
      return false;
    }

    return (
      typeof (value as { then?: unknown }).then === 'function'
    );
  }
}

export { OrderEventFeed as InMemoryOrderEventFeed };
export type OrderEventFeedService = OrderEventFeed;
export default OrderEventFeed;