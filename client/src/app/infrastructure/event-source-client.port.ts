/**
 * Callbacks con los que el adaptador de transporte entrega la apertura,
 * los mensajes crudos y los fallos notificados por el navegador.
 */
export interface EventSourceClientHandlers {
  readonly onOpen: () => void;
  readonly onMessage: (payload: unknown) => void;
  readonly onError: (error: unknown) => void;
}

/**
 * Puerto de infraestructura para consumir un stream SSE sin acoplar el
 * núcleo a la API EventSource del navegador.
 *
 * La función devuelta por `open` libera la suscripción y cierra el
 * transporte. El consumidor debe invocarla al destruir la vista.
 */
export abstract class EventSourceClient {
  abstract open(
    url: string,
    handlers: EventSourceClientHandlers,
    withCredentials?: boolean,
  ): () => void;
}

/**
 * Adaptador del navegador basado en EventSource. Es la única pieza del
 * proyecto que toca la API del navegador para el transporte SSE.
 *
 * Los mensajes se entregan sin interpretar su contenido: la deserialización
 * y la validación del evento de orden pertenecen al adaptador de aplicación.
 */
export class BrowserEventSourceClient extends EventSourceClient {
  override open(
    url: string,
    handlers: EventSourceClientHandlers,
    withCredentials = false,
  ): () => void {
    let closed = false;

    if (typeof EventSource === 'undefined') {
      handlers.onError(
        new Error('EventSource no está disponible en este entorno de ejecución.'),
      );
      return () => {
        closed = true;
      };
    }

    let source: EventSource;
    try {
      source = new EventSource(url, { withCredentials });
    } catch (error) {
      handlers.onError(error);
      return () => {
        closed = true;
      };
    }

    source.onopen = () => {
      if (!closed) {
        handlers.onOpen();
      }
    };

    source.onmessage = (event: MessageEvent) => {
      if (!closed) {
        handlers.onMessage(event.data);
      }
    };

    source.onerror = (event: Event) => {
      if (!closed) {
        handlers.onError(event);
      }
    };

    return () => {
      if (closed) {
        return;
      }
      closed = true;
      source.onopen = null;
      source.onmessage = null;
      source.onerror = null;
      source.close();
    };
  }
}