import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  OnModuleDestroy,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import { KafkaOrderEventConsumer } from './kafka-order-event-consumer';
import type { KafkaConsumerSettings, OrderKafkaSettings as OrdersKafkaSettings } from './kafka-settings';
import { KafkaTopicProvisioner } from './kafka-topic-provisioner';
import type { TopicProvisioningRequest } from './topic-provisioning.models';

type UnknownRecord = Record<string, unknown>;

export class OrdersKafkaStartupError extends Error {
  override readonly name = 'OrdersKafkaStartupError';

  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class OrdersKafkaShutdownError extends Error {
  override readonly name = 'OrdersKafkaShutdownError';

  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): string | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }
  }

  return undefined;
}

function readNumber(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): number | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
      }

      if (typeof value === 'string' && value.trim().length > 0) {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) {
          return parsed;
        }
      }
    }
  }

  return undefined;
}

function readUnknown(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): unknown {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (value !== undefined && value !== null) {
        return value;
      }
    }
  }

  return undefined;
}

function environmentInteger(name: string): number | undefined {
  const raw = process.env[name];
  if (!raw) {
    return undefined;
  }

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.trunc(parsed);
}

function positiveInteger(value: number | undefined): number | undefined {
  if (value === undefined || value <= 0) {
    return undefined;
  }

  return Math.trunc(value);
}

/**
 * Construye una solicitud completa aunque la configuración sólo exponga el
 * subconjunto de propiedades del consumidor. El aprovisionador sigue siendo
 * responsable de validar la solicitud antes de contactar al broker.
 */
export function buildTopicProvisioningRequest(
  settings?: OrdersKafkaSettings | KafkaConsumerSettings,
): TopicProvisioningRequest {
  const root: UnknownRecord = isRecord(settings)
    ? (settings as unknown as UnknownRecord)
    : {};
  const explicitRequest: UnknownRecord = isRecord(root.provisioningRequest)
    ? root.provisioningRequest
    : isRecord(root.topicProvisioning)
      ? root.topicProvisioning
      : {};

  const records: UnknownRecord[] = [
    explicitRequest,
    isRecord(root.provisioning) ? root.provisioning : {},
    isRecord(root.topicProvisioning) ? root.topicProvisioning : {},
    root,
    isRecord(root.topic) ? root.topic : {},
    isRecord(root.consumer) ? root.consumer : {},
    isRecord(root.kafka) ? root.kafka : {},
  ];

  const topic =
    readString(records, ['topic', 'topicName', 'name']) ??
    process.env.KAFKA_TOPIC?.trim() ??
    'orders.events';

  const partitions =
    positiveInteger(
      readNumber(records, [
        'numPartitions',
        'partitions',
        'partitionCount',
        'topicPartitions',
      ]),
    ) ??
    environmentInteger('KAFKA_TOPIC_PARTITIONS') ??
    1;

  const replicationFactor =
    positiveInteger(
      readNumber(records, [
        'replicationFactor',
        'replicas',
        'replication',
      ]),
    ) ??
    environmentInteger('KAFKA_TOPIC_REPLICATION_FACTOR') ??
    1;

  const request: UnknownRecord = {
    topic,
    topicName: topic,
    partitions,
    numPartitions: partitions,
    replicationFactor,
  };

  const configEntries = readUnknown(records, [
    'configEntries',
    'topicConfigEntries',
  ]);

  if (configEntries !== undefined) {
    request.configEntries = configEntries;
  }

  // Las propiedades explícitas de configuración conservan cualquier opción
  // adicional que el aprovisionador soporte sin acoplar este runtime a KafkaJS.
  return {
    ...request,
    ...explicitRequest,
    topic,
    topicName:
      readString([explicitRequest], ['topic', 'topicName']) ?? topic,
  } as unknown as TopicProvisioningRequest;
}

function topicNameOf(request: TopicProvisioningRequest): string {
  const record: UnknownRecord = isRecord(request)
    ? (request as unknown as UnknownRecord)
    : {};
  return (
    readString([record], ['topic', 'topicName']) ??
    process.env.KAFKA_TOPIC?.trim() ??
    'orders.events'
  );
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Injectable()
export class OrdersKafkaRuntime
  implements
    OnModuleInit,
    OnApplicationBootstrap,
    OnModuleDestroy,
    OnApplicationShutdown
{
  private readonly logger = new Logger(OrdersKafkaRuntime.name);
  private readonly settings?: OrdersKafkaSettings | KafkaConsumerSettings;

  private started = false;
  private consumerStarted = false;
  private startPromise: Promise<void> | null = null;
  private stopPromise: Promise<void> | null = null;

  constructor(
    private readonly topicProvisioner: KafkaTopicProvisioner,
    private readonly orderEventConsumer: KafkaOrderEventConsumer,
    @Optional() settings?: OrdersKafkaSettings | KafkaConsumerSettings,
  ) {
    this.settings = settings;
  }

  async onModuleInit(): Promise<void> {
    await this.start();
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.shutdownQuietly();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.shutdownQuietly();
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    if (this.startPromise) {
      await this.startPromise;
      return;
    }

    const request = buildTopicProvisioningRequest(this.settings);
    const pending = this.bootstrap(request);
    this.startPromise = pending;

    try {
      await pending;
      this.started = true;
    } finally {
      this.startPromise = null;
    }
  }

  async stop(): Promise<void> {
    if (this.stopPromise) {
      await this.stopPromise;
      return;
    }

    const pending = this.performStop();
    this.stopPromise = pending;

    try {
      await pending;
    } finally {
      this.stopPromise = null;
    }
  }

  isRunning(): boolean {
    return this.started;
  }

  private async bootstrap(
    request: TopicProvisioningRequest,
  ): Promise<void> {
    const topic = topicNameOf(request);

    // Primero se garantiza la existencia del topic: el consumidor nunca debe
    // arrancar contra un destino ausente ni depender de auto-creación del broker.
    try {
      await this.topicProvisioner.ensureTopic(request);
      this.logger.log(`Kafka topic "${topic}" is ready.`);
    } catch (error) {
      throw new OrdersKafkaStartupError(
        `Kafka topic "${topic}" could not be provisioned. Check KAFKA_BROKERS and broker availability.`,
        error,
      );
    }

    try {
      await this.orderEventConsumer.start();
      this.consumerStarted = true;
      this.logger.log('Kafka order-event consumer started.');
    } catch (error) {
      throw new OrdersKafkaStartupError(
        'The Kafka order-event consumer could not be started.',
        error,
      );
    }
  }

  private async performStop(): Promise<void> {
    const starting = this.startPromise;

    if (starting) {
      try {
        await starting;
      } catch {
        // El error de arranque ya fue propagado por start().
      }
    }

    if (!this.consumerStarted) {
      this.started = false;
      return;
    }

    this.consumerStarted = false;

    try {
      await this.orderEventConsumer.stop();
      this.logger.log('Kafka order-event consumer stopped.');
    } catch (error) {
      throw new OrdersKafkaShutdownError(
        'The Kafka order-event consumer did not stop cleanly.',
        error,
      );
    } finally {
      this.started = false;
    }
  }

  private async shutdownQuietly(): Promise<void> {
    try {
      await this.stop();
    } catch (error) {
      this.logger.error(
        `Kafka runtime shutdown failed: ${describeError(error)}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}

export {
  OrdersKafkaRuntime as KafkaOrdersRuntime,
  OrdersKafkaRuntime as OrdersKafkaLifecycle,
};