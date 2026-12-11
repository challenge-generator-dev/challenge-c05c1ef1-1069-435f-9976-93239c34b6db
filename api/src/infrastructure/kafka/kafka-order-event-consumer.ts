import type { OrderEvent, OrderStatus } from '../../domain/order-event';
import type {
  KafkaConsumerClient,
  KafkaMessage,
} from '../../application/ports/kafka-consumer-client.port';
import type { OrderEventHandler } from '../../application/ports/order-event-handler.port';
import type { KafkaConsumerSettings } from './kafka-settings';

const ORDER_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;

const ISO_UTC_DATE_TIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/;

const DEFAULT_TOPIC = 'orders.events';
const DEFAULT_GROUP_ID = 'orders-live-ui';

export interface InvalidOrderEventMessageOptions {
  readonly cause?: unknown;
  readonly value?: unknown;
}

/**
 * Error del adaptador de entrada: el payload recibido desde Kafka no puede
 * convertirse en un OrderEvent válido. El mensaje original no se entrega al
 * núcleo y el fallo queda disponible para observabilidad.
 */
export class InvalidOrderEventMessage extends Error {
  readonly name = 'InvalidOrderEventMessage';
  readonly value?: unknown;

  constructor(
    message: string,
    options?: InvalidOrderEventMessageOptions,
  ) {
    super(
      message,
      options?.cause === undefined
        ? undefined
        : { cause: options.cause },
    );
    Object.setPrototypeOf(this, new.target.prototype);
    this.value = options?.value;
  }
}

export interface KafkaConsumerSubscription {
  readonly topic: string;
  readonly groupId: string;
  readonly fromBeginning: boolean;
}

interface KafkaConsumerSettingsShape {
  readonly topic?: string;
  readonly topicName?: string;
  readonly groupId?: string;
  readonly group?: string;
}

interface KafkaConsumerClientShape {
  connect?: () => Promise<void>;
  subscribe?: (
    subscription: KafkaConsumerSubscription,
  ) => Promise<void>;
  run?: (
    handler: (message: KafkaMessage) => Promise<void>,
  ) => Promise<void>;
  stop?: () => Promise<void>;
  disconnect?: () => Promise<void>;
}

function isOrderEventHandler(
  value: unknown,
): value is OrderEventHandler {
  return (
    typeof (value as { handle?: unknown } | null | undefined)
      ?.handle === 'function'
  );
}

function firstNonBlank(
  ...values: readonly (string | undefined)[]
): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value;
    }
  }
  return '';
}

function isValidUtcIsoDateTime(value: string): boolean {
  if (!ISO_UTC_DATE_TIME.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) {
    return false;
  }

  return (
    new Date(timestamp).toISOString().slice(0, 19) ===
    value.slice(0, 19)
  );
}

/**
 * Adaptador de consumo. Controla el ciclo de suscripción, deserializa el
 * payload, descarta mensajes inválidos sin invocar el núcleo y entrega los
 * eventos válidos al handler en el mismo orden en que llegan.
 */
export class KafkaOrderEventConsumer {
  private readonly client: KafkaConsumerClient;
  private readonly settings: KafkaConsumerSettings;
  private readonly handler: OrderEventHandler;
  private readonly topic: string;
  private readonly groupId: string;
  private started = false;

  constructor(
    client: KafkaConsumerClient,
    settings: KafkaConsumerSettings,
    handler: OrderEventHandler,
  ) {
    this.client = client;

    if (
      isOrderEventHandler(settings) &&
      !isOrderEventHandler(handler)
    ) {
      this.handler = settings;
      this.settings = handler as unknown as KafkaConsumerSettings;
    } else {
      this.settings = settings;
      this.handler = handler;
    }

    const settingsShape = (this.settings ??
      {}) as KafkaConsumerSettingsShape;

    this.topic = firstNonBlank(
      settingsShape.topic,
      settingsShape.topicName,
      process.env.KAFKA_TOPIC,
      DEFAULT_TOPIC,
    );
    this.groupId = firstNonBlank(
      settingsShape.groupId,
      settingsShape.group,
      process.env.KAFKA_GROUP_ID,
      DEFAULT_GROUP_ID,
    );
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    const client = this.clientShape();

    if (typeof client.connect === 'function') {
      await client.connect();
    }

    await this.subscribe();

    if (typeof client.run === 'function') {
      await client.run(async (message: KafkaMessage) => {
        await this.consume(message);
      });
    }

    this.started = true;
  }

  async stop(): Promise<void> {
    const client = this.clientShape();

    try {
      if (typeof client.stop === 'function') {
        await client.stop();
      }
    } finally {
      if (typeof client.disconnect === 'function') {
        await client.disconnect();
      }
      this.started = false;
    }
  }

  async consume(message: KafkaMessage): Promise<void> {
    const event = this.deserialize(message);
    const handler = this.handler;

    if (!handler || typeof handler.handle !== 'function') {
      throw new Error(
        'KafkaOrderEventConsumer requiere un OrderEventHandler para entregar el evento.',
      );
    }

    await handler.handle(event);
  }

  private clientShape(): KafkaConsumerClientShape {
    return this.client as unknown as KafkaConsumerClientShape;
  }

  private async subscribe(): Promise<void> {
    const client = this.clientShape();
    const subscribe = client.subscribe;

    if (typeof subscribe !== 'function') {
      throw new Error(
        'KafkaConsumerClient no expone una operación de suscripción.',
      );
    }

    const subscription: KafkaConsumerSubscription = {
      topic: this.topic,
      groupId: this.groupId,
      fromBeginning: false,
    };

    const flexibleSubscribe = subscribe as unknown as (
      subscriptionOrTopic: KafkaConsumerSubscription | string,
      groupId?: string,
    ) => Promise<void>;

    if (flexibleSubscribe.length >= 2) {
      await flexibleSubscribe.call(
        this.client,
        this.topic,
        this.groupId,
      );
      return;
    }

    await flexibleSubscribe.call(this.client, subscription);
  }

  private deserialize(message: KafkaMessage): OrderEvent {
    if (message === null || message === undefined) {
      throw new InvalidOrderEventMessage(
        'El mensaje de Kafka no contiene ningún payload.',
      );
    }

    const envelope = message as unknown as {
      value?: unknown;
      payload?: unknown;
    };
    const raw =
      envelope.value !== undefined
        ? envelope.value
        : envelope.payload;

    if (raw === null || raw === undefined) {
      throw new InvalidOrderEventMessage(
        'El mensaje de Kafka no contiene valor.',
        { value: raw },
      );
    }

    return this.toOrderEvent(this.parsePayload(raw));
  }

  private parsePayload(raw: unknown): unknown {
    if (typeof raw === 'string') {
      if (raw.trim().length === 0) {
        throw new InvalidOrderEventMessage(
          'El payload del mensaje está vacío.',
          { value: raw },
        );
      }

      try {
        return JSON.parse(raw) as unknown;
      } catch (error) {
        throw new InvalidOrderEventMessage(
          'El payload del mensaje no es JSON válido.',
          { cause: error, value: raw },
        );
      }
    }

    if (raw instanceof Uint8Array) {
      return this.parsePayload(
        Buffer.from(raw).toString('utf8'),
      );
    }

    if (typeof raw === 'object') {
      return raw;
    }

    throw new InvalidOrderEventMessage(
      'El payload del mensaje tiene un formato no soportado.',
      { value: raw },
    );
  }

  private toOrderEvent(payload: unknown): OrderEvent {
    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload)
    ) {
      throw new InvalidOrderEventMessage(
        'El payload no representa un OrderEvent válido.',
        { value: payload },
      );
    }

    const candidate = payload as Record<string, unknown>;

    return Object.freeze({
      eventId: this.requireText(
        candidate.eventId,
        'eventId',
      ),
      orderId: this.requireText(
        candidate.orderId,
        'orderId',
      ),
      status: this.requireStatus(candidate.status),
      occurredAt: this.requireOccurredAt(
        candidate.occurredAt,
      ),
    });
  }

  private requireText(value: unknown, field: string): string {
    if (
      typeof value !== 'string' ||
      value.trim().length === 0
    ) {
      throw new InvalidOrderEventMessage(
        `El campo ${field} del evento es obligatorio.`,
        { value },
      );
    }

    return value;
  }

  private requireStatus(value: unknown): OrderStatus {
    if (
      typeof value !== 'string' ||
      !(ORDER_STATUSES as readonly string[]).includes(value)
    ) {
      throw new InvalidOrderEventMessage(
        `El estado ${String(value)} no es un OrderStatus válido.`,
        { value },
      );
    }

    return value as OrderStatus;
  }

  private requireOccurredAt(value: unknown): string {
    if (
      typeof value !== 'string' ||
      !isValidUtcIsoDateTime(value)
    ) {
      throw new InvalidOrderEventMessage(
        'La fecha occurredAt debe ser ISO-8601 UTC.',
        { value },
      );
    }

    return value;
  }
}