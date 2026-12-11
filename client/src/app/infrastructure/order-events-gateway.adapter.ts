import { Injectable } from '@angular/core';

import { OrderEventsStreamHandlers } from '../core/ports/order-events-gateway.port';
import { SseOrderEventsClient } from './sse-order-events.client';

/**
 * Adaptador de salida que reexpone el cliente SSE a quien necesita suscribirse
 * a los eventos de órdenes. No implementa el puerto del núcleo directamente:
 * la traducción del transporte, la validación de payloads y el manejo de
 * errores permanecen en SseOrderEventsClient.
 *
 * Su única responsabilidad propia es validar que los handlers estén completos
 * y garantizar que la función de liberación sea idempotente.
 */
@Injectable()
export class OrderEventsGatewayAdapter {
  constructor(private readonly sseOrderEventsClient: SseOrderEventsClient) {}

  /** Suscribe los handlers al stream de órdenes y devuelve la liberación. */
  subscribe(handlers: OrderEventsStreamHandlers): () => void {
    this.assertHandlers(handlers);

    const release = this.sseOrderEventsClient.connect(handlers);
    return this.once(release);
  }

  private assertHandlers(handlers: OrderEventsStreamHandlers): void {
    const callbacks: ReadonlyArray<keyof OrderEventsStreamHandlers> = [
      'onOpen',
      'onEvent',
      'onError',
    ];

    for (const name of callbacks) {
      if (typeof handlers[name] !== 'function') {
        throw new TypeError(`El handler "${name}" es obligatorio para suscribirse a las órdenes.`);
      }
    }
  }

  private once(release: () => void): () => void {
    let released = false;

    return (): void => {
      if (released) {
        return;
      }
      released = true;
      release();
    };
  }
}

export { OrderEventsGatewayAdapter as SseOrderEventsGatewayAdapter };