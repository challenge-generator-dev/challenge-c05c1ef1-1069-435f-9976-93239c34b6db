import { KafkaOrderEventProducer } from '../infrastructure/kafka/kafka-order-event-producer';
import type { OrderEvent } from '../domain/order-event';
import type {
  KafkaProducerClient,
  KafkaProducerRecord,
} from '../application/ports/kafka-producer-client.port';
import { KafkaPublishError } from '../infrastructure/kafka/kafka-producer.errors';
import type { KafkaProducerSettings } from '../infrastructure/kafka/kafka-settings';

class FakeKafkaProducerClient {
  readonly sentRecords: KafkaProducerRecord[] = [];

  sendImplementation: (
    record: KafkaProducerRecord,
  ) => Promise<unknown> = async () => undefined;

  send(record: KafkaProducerRecord): Promise<unknown> {
    this.sentRecords.push(record);
    return this.sendImplementation(record);
  }
}

function orderEvent(): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'order-42',
    status: 'CONFIRMED',
    occurredAt: '2026-01-01T10:00:00.000Z',
  } as unknown as OrderEvent;
}

function producerWith(client: FakeKafkaProducerClient) {
  return new KafkaOrderEventProducer(
    client as unknown as KafkaProducerClient,
    { topic: 'orders.events' } as unknown as KafkaProducerSettings,
  );
}

function sentMessage(record: KafkaProducerRecord): {
  topic: string | undefined;
  key: string | undefined;
  value: string | undefined;
} {
  const envelope = record as unknown as {
    topic?: string;
    key?: string;
    value?: string;
    messages?: Array<{ key?: string; value?: string }>;
  };
  const message = envelope.messages?.[0] ?? envelope;

  return {
    topic: envelope.topic,
    key: message.key,
    value: message.value,
  };
}

describe('KafkaOrderEventProducer', () => {
  it('envía un registro con clave orderId al topic configurado', async () => {
    const client = new FakeKafkaProducerClient();
    const producer = producerWith(client);
    const event = orderEvent();

    await producer.publish(event);

    expect(client.sentRecords).toHaveLength(1);

    const sent = sentMessage(client.sentRecords[0]);
    expect(sent.topic).toBe('orders.events');
    expect(sent.key).toBe('order-42');
    expect(JSON.parse(String(sent.value))).toEqual({
      eventId: 'evt-1',
      orderId: 'order-42',
      status: 'CONFIRMED',
      occurredAt: '2026-01-01T10:00:00.000Z',
    });
  });

  it('espera la confirmación del broker antes de resolver', async () => {
    const client = new FakeKafkaProducerClient();
    const producer = producerWith(client);
    let acknowledge: () => void = () => undefined;

    client.sendImplementation = () =>
      new Promise<void>((resolve) => {
        acknowledge = resolve;
      });

    const publishPromise = producer.publish(orderEvent());
    let resolved = false;
    void publishPromise.then(() => {
      resolved = true;
    });

    await Promise.resolve();
    await Promise.resolve();

    expect(client.sentRecords).toHaveLength(1);
    expect(resolved).toBe(false);

    acknowledge();
    await publishPromise;

    expect(resolved).toBe(true);
  });

  it('traduce un fallo del cliente Kafka', async () => {
    const client = new FakeKafkaProducerClient();
    const producer = producerWith(client);
    const failure = new Error('broker unavailable');

    client.sendImplementation = () => Promise.reject(failure);

    let captured: unknown;

    try {
      await producer.publish(orderEvent());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(KafkaPublishError);
    expect((captured as { cause?: unknown }).cause).toBe(failure);
    expect(client.sentRecords).toHaveLength(1);
  });
});