import { Injectable, Optional } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { OrderState } from '../../domain/order-state';
import {
  ServerEventSinkPort,
  type ServerEventChannel,
  type ServerEventSink,
} from './server-event-sink.port';

export interface SseServerEventSinkOptions {
  readonly heartbeatIntervalMs?: number;
  readonly allowedOrigin?: string;
}

const DEFAULT_HEARTBEAT_INTERVAL_MS = 15_000;
const DEFAULT_ALLOWED_ORIGIN = 'http://localhost:4200';

/**
 * Traduce Request/Response de Express al canal mínimo que consume el puerto.
 *
 * La desconexión se detecta sobre la respuesta: en Node moderno el evento
 * close del request puede dispararse apenas termina de leerse la petición GET,
 * antes de que el stream haya enviado nada.
 */
export function createHttpServerEventChannel(
  request: Request,
  response: Response,
): ServerEventChannel {
  const closeListeners = new Set<() => void>();
  let started = false;
  let ended = false;
  let closeNotified = false;

  const detachTransportListeners = (): void => {
    request.off('aborted', notifyClose);
    response.off('close', notifyClose);
  };

  const notifyClose = (): void => {
    if (closeNotified) {
      return;
    }

    closeNotified = true;
    detachTransportListeners();

    for (const listener of [...closeListeners]) {
      try {
        listener();
      } catch {
        // Un listener defectuoso no debe impedir la limpieza de los demás.
      }
    }

    closeListeners.clear();
  };

  request.on('aborted', notifyClose);
  response.on('close', notifyClose);

  return {
    start(headers: Readonly<Record<string, string>>): void {
      if (started || ended || response.destroyed) {
        return;
      }

      started = true;
      response.writeHead(200, { ...headers });
      response.flushHeaders?.();
    },

    write(chunk: string): void {
      if (ended || response.writableEnded || response.destroyed) {
        return;
      }

      response.write(chunk);
    },

    end(): void {
      if (ended) {
        return;
      }

      ended = true;

      if (!response.writableEnded && !response.destroyed) {
        response.end();
      }

      notifyClose();
    },

    onClose(listener: () => void): () => void {
      if (closeNotified) {
        listener();
        return () => undefined;
      }

      closeListeners.add(listener);
      return () => {
        closeListeners.delete(listener);
      };
    },
  };
}

function resolveHeartbeatInterval(value?: number): number {
  const configured =
    value ?? Number(process.env.SSE_HEARTBEAT_MS ?? Number.NaN);

  if (
    typeof configured !== 'number' ||
    !Number.isFinite(configured) ||
    configured <= 0
  ) {
    return DEFAULT_HEARTBEAT_INTERVAL_MS;
  }

  return configured;
}

function resolveAllowedOrigin(value?: string): string {
  const candidate = (
    value ??
    process.env.CORS_ORIGIN ??
    DEFAULT_ALLOWED_ORIGIN
  ).trim();

  return candidate.length > 0 ? candidate : DEFAULT_ALLOWED_ORIGIN;
}

function formatStateAsSseData(state: OrderState): string {
  const payload = {
    eventId: state.eventId,
    orderId: state.orderId,
    status: state.status,
    occurredAt: state.occurredAt,
  };

  return `data: ${JSON.stringify(payload)}\n\n`;
}

/**
 * Adaptador SSE sobre HTTP: escribe cabeceras text/event-stream, mensajes
 * data JSON, heartbeat periódico y limpia la conexión al cerrar.
 */
@Injectable()
export class SseServerEventSink extends ServerEventSinkPort {
  private readonly heartbeatIntervalMs: number;
  private readonly allowedOrigin: string;

  constructor(@Optional() options?: SseServerEventSinkOptions) {
    super();
    this.heartbeatIntervalMs = resolveHeartbeatInterval(
      options?.heartbeatIntervalMs,
    );
    this.allowedOrigin = resolveAllowedOrigin(options?.allowedOrigin);
  }

  open(channel: ServerEventChannel): ServerEventSink {
    let closed = false;
    let heartbeat: NodeJS.Timeout | null = null;
    let detachCloseListener: (() => void) | null = null;

    const stopHeartbeat = (): void => {
      if (heartbeat) {
        clearInterval(heartbeat);
        heartbeat = null;
      }
    };

    const cleanup = (): void => {
      if (closed) {
        return;
      }

      closed = true;
      stopHeartbeat();

      if (detachCloseListener) {
        const detach = detachCloseListener;
        detachCloseListener = null;
        detach();
      }

      channel.end();
    };

    channel.start({
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': this.allowedOrigin,
      Vary: 'Origin',
    });

    detachCloseListener = channel.onClose(cleanup);

    heartbeat = setInterval(() => {
      if (closed) {
        return;
      }

      channel.write(': heartbeat\n\n');
    }, this.heartbeatIntervalMs);

    heartbeat.unref?.();

    return {
      get closed(): boolean {
        return closed;
      },

      send(state: OrderState): void {
        if (closed) {
          return;
        }

        channel.write(formatStateAsSseData(state));
      },

      close(): void {
        cleanup();
      },
    };
  }
}

export { SseServerEventSink as HttpServerEventSink };
export { createHttpServerEventChannel as createSseHttpChannel };