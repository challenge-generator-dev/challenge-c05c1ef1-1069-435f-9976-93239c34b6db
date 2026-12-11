// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable, Signal, computed, signal } from '@angular/core';
import { OrderEvent, isOrderEvent } from './models/order-event.model';
import {
  OrdersLiveError,
  OrdersLiveState,
  createInitialOrdersLiveState,
  selectOrdersByRecency,
} from './models/orders-live-state.model';
import {
  ORDERS_CONNECTION_LABELS,
  OrdersLiveViewModel,
  toOrderLiveItemView,
} from './models/orders-live-view-model.model';
import { OrderEventsGateway } from './ports/order-events-gateway.port';
import { OrdersLiveStorePort } from './ports/orders-live-store.port';

@Injectable()
export class OrdersLiveStore extends OrdersLiveStorePort {
  private readonly writableState = signal<OrdersLiveState>(createInitialOrdersLiveState());
  private gatewayCleanup: (() => void) | null = null;
  private connectionVersion = 0;

  readonly state: Signal<OrdersLiveState> = this.writableState.asReadonly();
  readonly viewModel: Signal<OrdersLiveViewModel> = computed(() =>
    this.buildViewModel(this.writableState()),
  );

  constructor(private readonly orderEventsGateway: OrderEventsGateway) {
    super();
  }

  connect(): void {
    throw new Error('TODO(reto): connect');
  }

  disconnect(): void {
    throw new Error('TODO(reto): disconnect');
  }

  applyEvent(event: OrderEvent): void {
    throw new Error('TODO(reto): applyEvent');
  }

  applyEvents(events: readonly OrderEvent[]): void {
    throw new Error('TODO(reto): applyEvents');
  }

  markConnecting(): void {
    throw new Error('TODO(reto): markConnecting');
  }

  markConnected(): void {
    throw new Error('TODO(reto): markConnected');
  }

  reportError(error: OrdersLiveError): void {
    throw new Error('TODO(reto): reportError');
  }

  getOrder(orderId: string): OrderEvent | undefined {
    throw new Error('TODO(reto): getOrder');
  }

  reset(): void {
    throw new Error('TODO(reto): reset');
  }

  private isNewerOrEqual(incoming: OrderEvent, current: OrderEvent): boolean {
    throw new Error('TODO(reto): isNewerOrEqual');
  }

  private buildViewModel(state: OrdersLiveState): OrdersLiveViewModel {
    throw new Error('TODO(reto): buildViewModel');
  }
}