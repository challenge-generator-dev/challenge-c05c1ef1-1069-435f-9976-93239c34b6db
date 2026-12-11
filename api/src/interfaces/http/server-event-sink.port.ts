import type { OrderState } from '../../domain/order-state';

/**
 * Sesión de eventos de servidor ya abierta.
 *
 * El controlador solo necesita enviar estados y cerrar la sesión: las
 * cabeceras, el heartbeat y el formato de los mensajes viven en el adaptador.
 */
export interface ServerEventSink {
  /**
   * Entrega una proyección al cliente conectado. Las llamadas posteriores al
   * cierre se ignoran para no escribir sobre una respuesta ya finalizada.
   */
  send(state: OrderState): void;

  /**
   * Cierra la sesión de forma idempotente y libera el heartbeat y los
   * listeners asociados a la conexión.
   */
  close(): void;

  readonly closed: boolean;
}

/**
 * Canal de transporte mínimo que requiere una sesión SSE.
 *
 * El puerto no conoce Request ni Response: el adaptador HTTP traduce esos
 * objetos concretos a este contrato para que el controlador no quede acoplado
 * a Express.
 */
export interface ServerEventChannel {
  /**
   * Inicia la respuesta con las cabeceras que indica el adaptador SSE.
   */
  start(headers: Readonly<Record<string, string>>): void;

  /**
   * Escribe un fragmento ya formateado en el canal.
   */
  write(chunk: string): void;

  /**
   * Finaliza la respuesta de forma segura e idempotente.
   */
  end(): void;

  /**
   * Registra un listener de desconexión y devuelve la función para retirarlo.
   */
  onClose(listener: () => void): () => void;
}

/**
 * Puerto de salida para abrir sesiones escribibles de eventos de servidor.
 */
export abstract class ServerEventSinkPort {
  abstract open(channel: ServerEventChannel): ServerEventSink;
}

export { ServerEventSinkPort as ServerEventSinkFactory };

export type ServerEventSession = ServerEventSink;
export type ServerEventTransport = ServerEventChannel;