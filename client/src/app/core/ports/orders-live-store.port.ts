import { Signal } from '@angular/core';
import { OrderEvent } from '../models/order-event.model';
import { OrdersLiveError, OrdersLiveState } from '../models/orders-live-state.model';
import { OrdersLiveViewModel } from '../models/orders-live-view-model.model';

/**
 * Puerto de salida para consultar y actualizar los pedidos en vivo.
 * Se expone como clase abstracta para usarlo como token de inyección
 * de dependencias en los providers locales de la página.
 *
 * Las lecturas son Signals de solo lectura; las escrituras son comandos
 * explícitos que preservan la invariante de orden temporal por `orderId`.
 */
export abstract class OrdersLiveStorePort {
  /** Estado interno completo para consumidores que necesiten trazabilidad. */
  abstract readonly state: Signal<OrdersLiveState>;

  /** Modelo de vista listo para renderizar, con error y datos coexistentes. */
  abstract readonly viewModel: Signal<OrdersLiveViewModel>;

  /** Aplica un evento válido; ignora eventos con `occurredAt` anterior. */
  abstract applyEvent(event: OrderEvent): void;

  /** Aplica un lote preservando el orden temporal de cada orden. */
  abstract applyEvents(events: readonly OrderEvent[]): void;

  /** Marca el inicio de la apertura de la conexión. */
  abstract markConnecting(): void;

  /** Marca la conexión como abierta y limpia el último error transitorio. */
  abstract markConnected(): void;

  /** Registra un fallo conservando el último arreglo válido de órdenes. */
  abstract reportError(error: OrdersLiveError): void;

  /** Consulta puntual de la proyección vigente de una orden. */
  abstract getOrder(orderId: string): OrderEvent | undefined;

  /** Restablece el estado inicial; se usa al destruir la vista. */
  abstract reset(): void;
}