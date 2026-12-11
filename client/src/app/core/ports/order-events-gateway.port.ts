import { OrderEvent } from '../models/order-event.model';
import { OrdersLiveError } from '../models/orders-live-state.model';

/** Callbacks con los que el gateway entrega el ciclo de vida de la conexión. */
export interface OrderEventsStreamHandlers {
  /** Notifica que la conexión quedó abierta y lista para recibir eventos. */
  readonly onOpen: () => void;
  /** Entrega un evento ya validado; nunca recibe payloads crudos. */
  readonly onEvent: (event: OrderEvent) => void;
  /** Notifica un fallo de conexión o de interpretación del mensaje. */
  readonly onError: (error: OrdersLiveError) => void;
}

/**
 * Puerto de salida para obtener eventos de pedidos en tiempo real.
 * La implementación concreta vive en infraestructura y es la única que
 * conoce el mecanismo de transporte del navegador.
 *
 * `connect` abre la suscripción una sola vez y devuelve la función de
 * limpieza que debe invocarse al destruir la página para cerrar la conexión.
 */
export abstract class OrderEventsGateway {
  abstract connect(handlers: OrderEventsStreamHandlers): () => void;
}