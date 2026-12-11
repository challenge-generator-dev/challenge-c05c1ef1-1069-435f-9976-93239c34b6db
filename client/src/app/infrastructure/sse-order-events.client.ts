// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@angular/core';
import { OrderEvent } from '../core/models/order-event.model';
import { OrdersLiveError } from '../core/models/orders-live-state.model';
import {
  DEFAULT_ORDER_EVENTS_STREAM_CONFIG,
  StreamEndpointConfig,
} from '../core/models/stream-endpoint-config.model';
import {
  OrderEventsGateway,
  OrderEventsStreamHandlers,
} from '../core/ports/order-events-gateway.port';
import { EventSourceClient } from './event-source-client.port';

export type OrderEventGatewayHandlers = OrderEventsStreamHandlers;

export class LiveConnectionError extends Error implements OrdersLiveError {
  readonly kind = 'connection' as const;
  readonly retryable = true;
  readonly occurredAt: string;

  constructor(
    message = 'No fue posible mantener la conexión con el stream de órdenes.',
    occurredAt = new Date().toISOString(),
  ) {
    super(message);
    this.name = 'LiveConnectionError';
    this.occurredAt = occurredAt;
    Object.setPrototypeOf(this, LiveConnectionError.prototype);
  }
}

interface TransportCallbacks {
  readonly onOpen: () => void;
  readonly onEvent: (event: OrderEvent) => void;
  readonly onError: (error: OrdersLiveError) => void;
}

interface TransportOpenResult {
  readonly value: unknown;
  readonly callbackDriven: boolean;
}

interface TransportInvocation {
  readonly args: readonly unknown[];
  readonly callbackDriven: boolean;
}

interface ResolvedArgument {
  readonly value: unknown;
  readonly deliversCallback: boolean;
}

type CleanupFunction = () => void;

@Injectable()
export class SseOrderEventsClient extends OrderEventsGateway {
  readonly endpoint: StreamEndpointConfig = DEFAULT_ORDER_EVENTS_STREAM_CONFIG;

  constructor(private readonly eventSourceClient: EventSourceClient) {
    super();
  }

  override connect(handlers: OrderEventGatewayHandlers): () => void {
    throw new Error('TODO(reto): connect');
  }

  private openTransport(callbacks: TransportCallbacks): TransportOpenResult {
    throw new Error('TODO(reto): openTransport');
  }

  private resolveTransportMethod(client: Record<string, unknown>): string | null {
    throw new Error('TODO(reto): resolveTransportMethod');
  }

  private resolveInvocation(
    method: (...args: unknown[]) => unknown,
    callbacks: TransportCallbacks,
  ): TransportInvocation {
    throw new Error('TODO(reto): resolveInvocation');
  }

  private readParameterNames(method: (...args: unknown[]) => unknown): string[] {
    throw new Error('TODO(reto): readParameterNames');
  }

  private resolveArgument(
    parameterName: string,
    index: number,
    total: number,
    handlerFacade: Record<string, unknown>,
    callbacks: TransportCallbacks,
  ): ResolvedArgument {
    throw new Error('TODO(reto): resolveArgument');
  }

  private resolvePositionalArgument(
    index: number,
    total: number,
    handlerFacade: Record<string, unknown>,
  ): ResolvedArgument {
    throw new Error('TODO(reto): resolvePositionalArgument');
  }

  private createHandlerFacade(callbacks: TransportCallbacks): Record<string, unknown> {
    throw new Error('TODO(reto): createHandlerFacade');
  }

  private attachReturnedSource(value: unknown, callbacks: TransportCallbacks): void {
    throw new Error('TODO(reto): attachReturnedSource');
  }

  private resolveTransportCleanup(value: unknown): CleanupFunction | null {
    throw new Error('TODO(reto): resolveTransportCleanup');
  }

  private toCleanup(value: unknown): CleanupFunction | null {
    throw new Error('TODO(reto): toCleanup');
  }

  private receivePayload(payload: unknown, callbacks: TransportCallbacks): void {
    throw new Error('TODO(reto): receivePayload');
  }

  private unwrapPayload(payload: unknown): unknown {
    throw new Error('TODO(reto): unwrapPayload');
  }

  private emitParsedEvent(candidate: unknown, callbacks: TransportCallbacks): void {
    throw new Error('TODO(reto): emitParsedEvent');
  }

  private reportTransportError(callbacks: TransportCallbacks, cause: unknown): void {
    throw new Error('TODO(reto): reportTransportError');
  }

  private isOrdersLiveError(value: unknown): value is OrdersLiveError {
    throw new Error('TODO(reto): isOrdersLiveError');
  }

  private createProtocolError(): OrdersLiveError {
    throw new Error('TODO(reto): createProtocolError');
  }
}