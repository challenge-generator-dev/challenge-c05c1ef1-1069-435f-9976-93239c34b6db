// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import { OrderEventValidationError } from '../domain/order-event.errors';
import type { OrderEvent, OrderEventInput } from '../domain/order-event';
import { OrderEventSink } from './ports/order-event-sink.port';
import { OrderPublishingPort } from './ports/order-publishing.port';

const ORDER_STATUSES: readonly OrderEvent['status'][] = [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const ISO_UTC_DATE_TIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

/**
 * Caso de uso de publicación. Valida el evento y delega la publicación
 * en el puerto de salida; la confirmación del broker viaja de vuelta al
 * llamador sin ser simulada aquí.
 */
@Injectable()
export class OrderEventPublisher extends OrderPublishingPort {
  constructor(
    @Inject(OrderEventSink)
    private readonly orderEventSink: OrderEventSink,
  ) {
    super();
  }

  async publish(input: OrderEventInput): Promise<OrderEvent> {
    throw new Error('TODO(reto): publish');
  }

  private toValidatedEvent(input: OrderEventInput): OrderEvent {
    if (
      typeof input !== 'object' ||
      input === null ||
      Array.isArray(input)
    ) {
      this.fail('El evento de orden debe ser un objeto válido.');
    }

    const candidate = input as unknown as Record<string, unknown>;

    return Object.freeze({
      eventId: this.requireText(candidate.eventId, 'eventId'),
      orderId: this.requireText(candidate.orderId, 'orderId'),
      status: this.requireStatus(candidate.status),
      occurredAt: this.requireOccurredAt(candidate.occurredAt),
    });
  }

  private requireText(
    value: unknown,
    field: 'eventId' | 'orderId',
  ): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      this.fail(
        `El campo ${field} del evento es obligatorio y no puede estar vacío.`,
      );
    }

    return value;
  }

  private requireStatus(value: unknown): OrderEvent['status'] {
    if (
      typeof value !== 'string' ||
      !(ORDER_STATUSES as readonly string[]).includes(value)
    ) {
      this.fail(
        'El estado del evento no pertenece al ciclo de vida de una orden.',
      );
    }

    return value as OrderEvent['status'];
  }

  private requireOccurredAt(value: unknown): string {
    if (typeof value !== 'string' || !ISO_UTC_DATE_TIME.test(value)) {
      this.fail('La fecha occurredAt debe usar formato ISO-8601 UTC.');
    }

    const timestamp = Date.parse(value);

    if (!Number.isFinite(timestamp)) {
      this.fail('La fecha occurredAt no representa un instante válido.');
    }

    const canonicalPrefix = new Date(timestamp).toISOString().slice(0, 19);

    if (canonicalPrefix !== value.slice(0, 19)) {
      this.fail('La fecha occurredAt contiene una fecha u hora inexistente.');
    }

    return value;
  }

  private fail(message: string): never {
    throw new OrderEventValidationError(message);
  }
}