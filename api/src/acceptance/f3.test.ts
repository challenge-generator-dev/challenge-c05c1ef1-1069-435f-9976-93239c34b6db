import {
  InvalidOrderEventMessage,
  KafkaOrderEventConsumer,
} from '../infrastructure/kafka/kafka-order-event-consumer';
import type {
  KafkaConsumerClient,
  KafkaMessage,
} from '../application/ports/kafka-consumer-client.port';
import { OrderEventHandler } from '../application/ports/order-event-handler.port';
import type { OrderEvent } from '../domain/order-event';
import type { KafkaConsumerSettings } from '../infrastructure/kafka/kafka-settings';

const TOPIC = 'orders.events';
const GROUP_ID = 'orders-live-ui';

interface RecordedSubscription {
  readonly topic: string;
  readonly groupId: string;
}

class FakeKafkaConsumerClient {
  readonly subscriptions: RecordedSubscription[] = [];
  connectCalls = 0;
  disconnectCalls = 0;
  connected = false;

  async connect(): Promise<void> {
    this.connectCalls += 1;
    this.connected = true;
  }

  async subscribe(subscription: {
    topic: string;
    groupId: string;
  }): Promise<void> {
    this.subscriptions.push({
      topic: subscription.topic,
      groupId: subscription.groupId,
    });
  }

  async disconnect(): Promise<void> {
    this.disconnectCalls += 1;
    this.connected = false;
  }
}

class SpyOrderEventHandler extends OrderEventHandler {
  readonly received: OrderEvent[] = [];
  invocations = 0;
  failure: Error | null = null;

  async handle(event: OrderEvent): Promise<void> {
    this.invocations += 1;
    this.received.push(event);

    if (this.failure) {
      throw this.failure;
    }
  }
}

function consumerSettings(): KafkaConsumerSettings {
  return {
    clientId: 'orders-api',
    brokers: ['localhost:9092'],
    topic: TOPIC,
    groupId: GROUP_ID,
  } as unknown as KafkaConsumerSettings;
}

function kafkaMessage(payload: unknown): KafkaMessage {
  const value =
    typeof payload === 'string'
      ? payload
      : JSON.stringify(payload);

  return {
    topic: TOPIC,
    partition: 0,
    offset: '0',
    key: 'order-1',
    value,
    timestamp: '0',
  } as unknown as KafkaMessage;
}

function validEvent(
  overrides: Partial<OrderEvent> = {},
): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    status: 'CREATED',
    occurredAt: '2025-05-01T10:00:00.000Z',
    ...overrides,
  };
}

function buildConsumer(
  handler: SpyOrderEventHandler = new SpyOrderEventHandler(),
): {
  client: FakeKafkaConsumerClient;
  handler: SpyOrderEventHandler;
  consumer: KafkaOrderEventConsumer;
} {
  const client = new FakeKafkaConsumerClient();
  const consumer = new KafkaOrderEventConsumer(
    client as unknown as KafkaConsumerClient,
    consumerSettings(),
    handler,
  );

  return { client, handler, consumer };
}

describe('KafkaOrderEventConsumer', () => {
  it('se suscribe al topic y grupo configurados', async () => {
    const { client, consumer } = buildConsumer();

    await consumer.start();

    expect(client.connected).toBe(true);
    expect(client.connectCalls).toBe(1);
    expect(client.subscriptions).toHaveLength(1);
    expect(client.subscriptions[0]).toEqual({
      topic: TOPIC,
      groupId: GROUP_ID,
    });
  });

  it('entrega eventos válidos al handler en orden de llegada', async () => {
    const { consumer, handler } = buildConsumer();
    const first = validEvent();
    const second = validEvent({
      eventId: 'evt-2',
      status: 'CONFIRMED',
      occurredAt: '2025-05-01T10:00:05.000Z',
    });

    await consumer.consume(kafkaMessage(first));
    await consumer.consume(kafkaMessage(second));

    expect(handler.received).toHaveLength(2);
    expect(handler.received[0]).toMatchObject(first);
    expect(handler.received[1]).toMatchObject(second);
  });

  it('rechaza un payload malformado sin invocar el handler', async () => {
    const { consumer, handler } = buildConsumer();

    await expect(
      consumer.consume(kafkaMessage('{not-json')),
    ).rejects.toBeInstanceOf(InvalidOrderEventMessage);

    await expect(
      consumer.consume(
        kafkaMessage({
          eventId: 'evt-bad',
          orderId: 'order-1',
          status: 'UNKNOWN',
          occurredAt: '2025-05-01T10:00:00.000Z',
        }),
      ),
    ).rejects.toBeInstanceOf(InvalidOrderEventMessage);

    expect(handler.invocations).toBe(0);
    expect(handler.received).toHaveLength(0);
  });

  it('propaga el fallo del handler sin reintentar el mensaje', async () => {
    const handler = new SpyOrderEventHandler();
    handler.failure = new Error('fallo del handler');
    const { consumer } = buildConsumer(handler);

    await expect(
      consumer.consume(kafkaMessage(validEvent())),
    ).rejects.toThrow('fallo del handler');

    expect(handler.invocations).toBe(1);
    expect(handler.received).toHaveLength(1);
  });
});