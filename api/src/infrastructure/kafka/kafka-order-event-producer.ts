// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';

import type { OrderEvent } from '../../domain/order-event';
import { OrderEventSink } from '../../application/ports/order-event-sink.port';
import { KafkaProducerClient } from '../../application/ports/kafka-producer-client.port';
import { KafkaPublishError } from './kafka-producer.errors';
import type { KafkaProducerSettings } from './kafka-settings';

interface KafkaProducerClientShape {
  send?: (record: unknown) => Promise<unknown>;
  publish?: (record: unknown) => Promise<unknown>;
  produce?: (record: unknown) => Promise<unknown>;
}

function publishError(
  message: string,
  cause: unknown,
): KafkaPublishError {
  const ErrorType = KafkaPublishError as unknown as new (
    detail: string,
    reason?: unknown,
  ) => KafkaPublishError;
  const error = new ErrorType(message, cause);

  if ((error as { cause?: unknown }).cause === undefined) {
    Object.defineProperty(error, 'cause', {
      value: cause,
      configurable: true,
      enumerable: false,
    });
  }

  return error;
}

@Injectable()
export class KafkaOrderEventProducer extends OrderEventSink {
  constructor(
    private readonly producerClient: KafkaProducerClient,
    private readonly settings: KafkaProducerSettings,
  ) {
    super();
  }

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }
}