import { Injectable, Signal } from '@angular/core';
import { OrderEvent } from '../core/models/order-event.model';
import { OrdersLiveError, OrdersLiveState } from '../core/models/orders-live-state.model';
import { OrdersLiveViewModel } from '../core/models/orders-live-view-model.model';
import { OrdersLiveStore } from '../core/orders-live.store';

/**
 * Adaptador de infraestructura que presenta el store de aplicación al resto de la
 * capa de infraestructura. No posee lógica propia: las transiciones de estado, la
 * conexión y la aplicación de eventos pertenecen a OrdersLiveStore (núcleo) y al
 * cliente SSE (adaptador de salida). Este archivo solo reenvía las operaciones.
 *
 * Las Signals se reexponen tal cual: los consumidores reciben las actualizaciones
 * reactivas del store sin conocer su implementación.
 */
@Injectable()
export class OrdersLiveStoreAdapter {
  readonly state: Signal<OrdersLiveState>;
  readonly viewModel: Signal<OrdersLiveViewModel>;

  constructor(private readonly store: OrdersLiveStore) {
    this.state = this.store.state;
    this.viewModel = this.store.viewModel;
  }

  /** Aplica un lote de eventos delegando la validación de orden al store. */
  applyEvents(events: readonly OrderEvent[]): void {
    this.store.applyEvents(events);
  }

  /** Marca el estado del store como conectando, antes de recibir el primer mensaje. */
  markConnecting(): void {
    this.store.markConnecting();
  }

  /** Marca el estado del store como conectado y con el stream abierto. */
  markConnected(): void {
    this.store.markConnected();
  }

  /** Registra un error de conservando el último arreglo válido de órdenes. */
  reportError(error: OrdersLiveError): void {
    this.store.reportError(error);
  }

  /** Devuelve la última proyección conocida de una orden, si existe. */
  getOrder(orderId: string): OrderEvent | undefined {
    return this.store.getOrder(orderId);
  }

  /** Restablece el store a su estado inicial sin órdenes proyectadas. */
  reset(): void {
    this.store.reset();
  }
}