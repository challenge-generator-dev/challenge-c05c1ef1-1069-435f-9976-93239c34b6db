import { Logger, Optional } from '@nestjs/common';
import {
  Consumer,
  ConsumerConfig,
  EachMessagePayload,
  Kafka,
  KafkaConfig,
} from 'kafkajs';
import type { KafkaMessage } from '../../application/ports/kafka-consumer-client.port';
import type { KafkaConsumerSettings, OrderKafkaSettings as OrdersKafkaSettings } from './kafka-settings';

type KafkaMessageHandler = (message: KafkaMessage) => Promise<void>;
type UnknownRecord = Record<string, unknown>;

interface KafkaConsumerSubscription {
  readonly topic: string;
  readonly groupId: string;
  readonly fromBeginning: boolean;
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): UnknownRecord | undefined {
  return isRecord(value) ? value : undefined;
}

function readText(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function readBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') {
    return true;
  }
  if (normalized === 'false' || normalized === '0') {
    return false;
  }

  return undefined;
}

function toPositiveInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0
      ? Math.floor(value)
      : undefined;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0
      ? Math.floor(parsed)
      : undefined;
  }

  return undefined;
}

function toNonNegativeInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0
      ? Math.floor(value)
      : undefined;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0
      ? Math.floor(parsed)
      : undefined;
  }

  return undefined;
}

function readTextSetting(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): string | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = readText(record[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return undefined;
}

function readBooleanSetting(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): boolean | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = readBoolean(record[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return undefined;
}

function readPositiveIntegerSetting(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): number | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = toPositiveInteger(record[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return undefined;
}

function readNonNegativeIntegerSetting(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): number | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = toNonNegativeInteger(record[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return undefined;
}

function requireText(value: unknown, field: string): string {
  const normalized = readText(value);
  if (normalized === undefined) {
    throw new TypeError(`El campo ${field} de la suscripción Kafka es obligatorio.`);
  }

  return normalized;
}

function parseBrokers(value: unknown): string[] {
  const brokers: string[] = [];

  if (typeof value === 'string') {
    for (const candidate of value.split(',')) {
      const broker = readText(candidate);
      if (broker !== undefined) {
        brokers.push(broker);
      }
    }
    return brokers;
  }

  if (Array.isArray(value)) {
    for (const candidate of value) {
      const broker = readText(candidate);
      if (broker !== undefined) {
        brokers.push(broker);
      }
    }
  }

  return brokers;
}

function toEnvironmentKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .toUpperCase();
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (isRecord(error) && typeof error.message === 'string') {
    return error.message;
  }

  return String(error);
}

function toBinary(value: unknown): string | Uint8Array | null {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value instanceof Uint8Array) {
    return value;
  }

  return String(value);
}

function normalizeHeaderValue(value: unknown): unknown {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (Buffer.isBuffer(value)) {
    return value.toString('utf8');
  }

  if (value instanceof Uint8Array) {
    return Buffer.from(value).toString('utf8');
  }

  if (Array.isArray(value)) {
    const normalized: unknown[] = [];
    for (const entry of value) {
      const item = normalizeHeaderValue(entry);
      if (item !== undefined) {
        normalized.push(item);
      }
    }
    return normalized;
  }

  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }

  return String(value);
}

function normalizeHeaders(value: unknown): Readonly<Record<string, unknown>> {
  const source = asRecord(value);
  if (!source) {
    return Object.freeze({});
  }

  const headers: Record<string, unknown> = {};
  for (const [name, headerValue] of Object.entries(source)) {
    const normalized = normalizeHeaderValue(headerValue);
    if (normalized !== undefined) {
      headers[name] = normalized;
    }
  }

  return Object.freeze(headers);
}

function toKafkaMessage(payload: EachMessagePayload): KafkaMessage {
  return {
    topic: payload.topic,
    partition: payload.partition,
    offset: payload.message.offset,
    key: toBinary(payload.message.key),
    value: toBinary(payload.message.value),
    headers: normalizeHeaders(payload.message.headers),
    timestamp: payload.message.timestamp,
  };
}

export class KafkajsConsumerClient {
  private readonly logger = new Logger(KafkajsConsumerClient.name);
  private readonly settings?: KafkaConsumerSettings | OrdersKafkaSettings;
  private readonly providedKafka?: Kafka;

  private kafka?: Kafka;
  private consumer?: Consumer;
  private groupId?: string;
  private subscription?: KafkaConsumerSubscription;
  private connected = false;
  private running = false;
  private subscribed = false;
  private connectPromise: Promise<void> | null = null;
  private stopPromise: Promise<void> | null = null;
  private disconnectPromise: Promise<void> | null = null;
  private processingTail: Promise<void> = Promise.resolve();

  constructor(
    @Optional() settings?: KafkaConsumerSettings | OrdersKafkaSettings,
    @Optional() kafkaClient?: Kafka,
  ) {
    this.settings = settings;
    this.providedKafka = kafkaClient;
  }

  async connect(): Promise<void> {
    if (this.connected && this.consumer) {
      return;
    }

    if (this.connectPromise) {
      await this.connectPromise;
      return;
    }

    const groupId =
      this.subscription?.groupId ??
      this.groupId ??
      this.resolveGroupId();

    const connection = (async (): Promise<void> => {
      const consumer = this.consumerFor(groupId);
      await consumer.connect();
      this.connected = true;
    })();

    this.connectPromise = connection;

    try {
      await connection;
    } catch (error) {
      const failedConsumer = this.consumer;

      this.connected = false;
      this.running = false;
      this.subscribed = false;
      this.consumer = undefined;
      this.groupId = undefined;

      if (failedConsumer) {
        try {
          await failedConsumer.disconnect();
        } catch (disconnectError) {
          if (!this.isIgnorableDisconnectError(disconnectError)) {
            this.logger.warn(
              `No fue posible limpiar el consumidor tras un fallo de conexión: ${errorMessage(disconnectError)}`,
            );
          }
        }
      }

      throw error;
    } finally {
      this.connectPromise = null;
    }
  }

  async subscribe(
    subscriptionOrTopic: KafkaConsumerSubscription | string,
    groupId?: string,
    fromBeginning?: boolean,
  ): Promise<void> {
    if (this.running) {
      throw new Error(
        'No se puede cambiar la suscripción mientras el consumidor está procesando mensajes.',
      );
    }

    const subscription = this.normalizeSubscription(
      subscriptionOrTopic,
      groupId,
      fromBeginning,
    );

    if (
      this.subscribed &&
      this.subscription &&
      (this.subscription.topic !== subscription.topic ||
        this.subscription.groupId !== subscription.groupId ||
        this.subscription.fromBeginning !== subscription.fromBeginning)
    ) {
      throw new Error(
        'El consumidor ya tiene una suscripción activa. Debe detenerse y desconectarse antes de cambiarla.',
      );
    }

    this.subscription = subscription;
    await this.connect();

    const consumer = this.consumerFor(subscription.groupId);

    if (!this.subscribed) {
      await consumer.subscribe({
        topic: subscription.topic,
        fromBeginning: subscription.fromBeginning,
      });
      this.subscribed = true;
    }
  }

  async run(handler: KafkaMessageHandler): Promise<void> {
    if (this.running) {
      return;
    }

    if (typeof handler !== 'function') {
      throw new TypeError('El handler de mensajes Kafka debe ser una función.');
    }

    this.running = true;

    try {
      await this.connect();

      if (!this.subscription) {
        this.subscription = this.normalizeSubscription(this.resolveTopic());
      }

      const subscription = this.subscription;
      const consumer = this.consumerFor(subscription.groupId);

      if (!this.subscribed) {
        await consumer.subscribe({
          topic: subscription.topic,
          fromBeginning: subscription.fromBeginning,
        });
        this.subscribed = true;
      }

      const records = this.settingsRecords();
      const autoCommit =
        readBooleanSetting(records, ['autoCommit']) ?? true;
      const concurrency =
        readPositiveIntegerSetting(records, [
          'partitionsConsumedConcurrently',
        ]) ?? 1;

      await consumer.run({
        autoCommit,
        partitionsConsumedConcurrently: concurrency,
        eachMessage: async (payload: EachMessagePayload): Promise<void> => {
          await this.enqueue(handler, toKafkaMessage(payload));
        },
      });
    } catch (error) {
      this.running = false;
      throw error;
    }
  }

  async stop(): Promise<void> {
    if (this.stopPromise) {
      await this.stopPromise;
      return;
    }

    const operation = this.performStop();
    this.stopPromise = operation;

    try {
      await operation;
    } finally {
      this.stopPromise = null;
    }
  }

  async disconnect(): Promise<void> {
    if (this.disconnectPromise) {
      await this.disconnectPromise;
      return;
    }

    const operation = (async (): Promise<void> => {
      let failure: unknown;
      let hasFailure = false;

      try {
        await this.stop();
      } catch (error) {
        failure = error;
        hasFailure = true;
      }

      const consumer = this.consumer;
      if (consumer) {
        try {
          await consumer.disconnect();
        } catch (error) {
          if (!this.isIgnorableDisconnectError(error) && !hasFailure) {
            failure = error;
            hasFailure = true;
          }
        }
      }

      this.consumer = undefined;
      this.groupId = undefined;
      this.connected = false;
      this.running = false;
      this.subscribed = false;

      if (hasFailure) {
        throw failure;
      }
    })();

    this.disconnectPromise = operation;

    try {
      await operation;
    } finally {
      this.disconnectPromise = null;
    }
  }

  async onModuleDestroy(): Promise<void> {
    try {
      await this.disconnect();
    } catch (error) {
      if (!this.isIgnorableDisconnectError(error)) {
        this.logger.warn(
          `La desconexión del consumidor Kafka finalizó con un error: ${errorMessage(error)}`,
        );
      }
    }
  }

  private async performStop(): Promise<void> {
    const consumer = this.consumer;
    this.running = false;

    if (!consumer) {
      this.connected = false;
      return;
    }

    try {
      await consumer.stop();
    } catch (error) {
      if (!this.isIgnorableStopError(error)) {
        throw error;
      }
    } finally {
      this.running = false;
    }
  }

  private enqueue(
    handler: KafkaMessageHandler,
    message: KafkaMessage,
  ): Promise<void> {
    const result = this.processingTail.then(() => handler(message));

    this.processingTail = result.then(
      () => undefined,
      () => undefined,
    );

    return result;
  }

  private consumerFor(groupId: string): Consumer {
    if (this.consumer) {
      if (this.groupId === groupId) {
        return this.consumer;
      }

      throw new Error(
        `El consumidor ya está asociado al grupo ${this.groupId ?? 'desconocido'} y no puede cambiarse a ${groupId} sin desconectarlo.`,
      );
    }

    const config: ConsumerConfig = {
      groupId,
      sessionTimeout: this.resolveTimeout(
        ['sessionTimeoutMs', 'sessionTimeout'],
        30000,
      ),
      heartbeatInterval: this.resolveTimeout(
        ['heartbeatIntervalMs', 'heartbeatInterval'],
        3000,
      ),
      retry: {
        retries: this.resolveRetryCount(),
        initialRetryTime: this.resolveTimeout(
          ['initialRetryTimeMs', 'initialRetryTime'],
          300,
        ),
        maxRetryTime: this.resolveTimeout(
          ['maxRetryTimeMs', 'maxRetryTime'],
          30000,
        ),
      },
    };

    const consumer = this.resolveKafka().consumer(config);
    this.consumer = consumer;
    this.groupId = groupId;
    this.connected = false;
    this.subscribed = false;

    return consumer;
  }

  private resolveKafka(): Kafka {
    if (this.kafka) {
      return this.kafka;
    }

    if (this.providedKafka) {
      this.kafka = this.providedKafka;
      return this.kafka;
    }

    const ssl = this.resolveSsl();
    const sasl = this.resolveSasl();

    const config: KafkaConfig = {
      clientId: this.resolveClientId(),
      brokers: this.resolveBrokers(),
      connectionTimeout: this.resolveTimeout(
        ['connectionTimeoutMs', 'connectionTimeout'],
        10000,
      ),
      authenticationTimeout: this.resolveTimeout(
        ['authenticationTimeoutMs', 'authenticationTimeout'],
        10000,
      ),
      requestTimeout: this.resolveTimeout(
        ['requestTimeoutMs', 'requestTimeout'],
        30000,
      ),
      retry: {
        retries: this.resolveRetryCount(),
        initialRetryTime: this.resolveTimeout(
          ['initialRetryTimeMs', 'initialRetryTime'],
          300,
        ),
        maxRetryTime: this.resolveTimeout(
          ['maxRetryTimeMs', 'maxRetryTime'],
          30000,
        ),
      },
      ...(ssl !== undefined ? { ssl } : {}),
      ...(sasl !== undefined ? { sasl } : {}),
    };

    this.kafka = new Kafka(config);
    return this.kafka;
  }

  private normalizeSubscription(
    subscriptionOrTopic: KafkaConsumerSubscription | string,
    groupId?: string,
    fromBeginning?: boolean,
  ): KafkaConsumerSubscription {
    if (typeof subscriptionOrTopic === 'string') {
      const topic = requireText(subscriptionOrTopic, 'topic');
      const resolvedGroupId =
        readText(groupId) ?? this.resolveGroupId();
      const resolvedFromBeginning =
        fromBeginning ?? this.resolveFromBeginning();

      return Object.freeze({
        topic,
        groupId: resolvedGroupId,
        fromBeginning: resolvedFromBeginning,
      });
    }

    if (
      subscriptionOrTopic === null ||
      typeof subscriptionOrTopic !== 'object'
    ) {
      throw new TypeError('La suscripción de Kafka no es válida.');
    }

    const subscription = subscriptionOrTopic as KafkaConsumerSubscription;
    const topic = requireText(subscription.topic, 'topic');
    const resolvedGroupId =
      readText(groupId) ??
      readText(subscription.groupId) ??
      this.resolveGroupId();
    const resolvedFromBeginning =
      fromBeginning ??
      (typeof subscription.fromBeginning === 'boolean'
        ? subscription.fromBeginning
        : this.resolveFromBeginning());

    return Object.freeze({
      topic,
      groupId: resolvedGroupId,
      fromBeginning: resolvedFromBeginning,
    });
  }

  private settingsRecords(): UnknownRecord[] {
    const root = asRecord(this.settings);
    if (!root) {
      return [];
    }

    const records: UnknownRecord[] = [];
    const add = (record: UnknownRecord | undefined): void => {
      if (record && records.indexOf(record) === -1) {
        records.push(record);
      }
    };

    add(root);

    for (const key of [
      'consumer',
      'client',
      'kafka',
      'admin',
      'producer',
      'config',
    ]) {
      add(asRecord(root[key]));
    }

    const initialRecords = records.slice();
    for (const record of initialRecords) {
      add(asRecord(record.retry));
    }

    return records;
  }

  private resolveBrokers(): string[] {
    const environmentBrokers = parseBrokers(process.env.KAFKA_BROKERS);
    if (environmentBrokers.length > 0) {
      return environmentBrokers;
    }

    for (const record of this.settingsRecords()) {
      for (const key of [
        'brokers',
        'bootstrapServers',
        'bootstrap.servers',
      ]) {
        const brokers = parseBrokers(record[key]);
        if (brokers.length > 0) {
          return brokers;
        }
      }
    }

    return ['localhost:9092'];
  }

  private resolveGroupId(): string {
    const environmentGroupId = readText(process.env.KAFKA_GROUP_ID);
    if (environmentGroupId !== undefined) {
      return environmentGroupId;
    }

    return (
      readTextSetting(this.settingsRecords(), ['groupId', 'group']) ??
      'orders-live-ui'
    );
  }

  private resolveClientId(): string {
    const environmentClientId = readText(process.env.KAFKA_CLIENT_ID);
    if (environmentClientId !== undefined) {
      return environmentClientId;
    }

    return (
      readTextSetting(this.settingsRecords(), ['clientId']) ??
      'orders-realtime-api'
    );
  }

  private resolveFromBeginning(): boolean {
    const environmentValue = readBoolean(
      process.env.KAFKA_FROM_BEGINNING,
    );
    if (environmentValue !== undefined) {
      return environmentValue;
    }

    return (
      readBooleanSetting(this.settingsRecords(), ['fromBeginning']) ??
      false
    );
  }

  private resolveRetryCount(): number {
    const environmentRetries = toNonNegativeInteger(
      process.env.KAFKA_RETRIES,
    );
    if (environmentRetries !== undefined) {
      return environmentRetries;
    }

    return (
      readNonNegativeIntegerSetting(this.settingsRecords(), ['retries']) ??
      5
    );
  }

  private resolveTimeout(
    keys: readonly string[],
    fallback: number,
  ): number {
    for (const key of keys) {
      const environmentValue = toPositiveInteger(
        process.env[`KAFKA_${toEnvironmentKey(key)}`],
      );
      if (environmentValue !== undefined) {
        return environmentValue;
      }
    }

    return (
      readPositiveIntegerSetting(this.settingsRecords(), keys) ?? fallback
    );
  }

  private resolveSsl(): KafkaConfig['ssl'] | undefined {
    const environmentSsl = readBoolean(process.env.KAFKA_SSL);
    if (environmentSsl !== undefined) {
      return environmentSsl;
    }

    for (const record of this.settingsRecords()) {
      const candidate = record.ssl;
      if (typeof candidate === 'boolean') {
        return candidate;
      }
      if (isRecord(candidate)) {
        return candidate as unknown as KafkaConfig['ssl'];
      }
    }

    return undefined;
  }

  private resolveSasl(): KafkaConfig['sasl'] | undefined {
    for (const record of this.settingsRecords()) {
      const candidate = asRecord(record.sasl);
      if (!candidate) {
        continue;
      }

      const mechanism = readText(candidate.mechanism);
      const username = readText(candidate.username);
      const password =
        typeof candidate.password === 'string'
          ? candidate.password
          : undefined;

      if (
        mechanism !== undefined &&
        username !== undefined &&
        password !== undefined
      ) {
        return {
          mechanism: mechanism.toLowerCase().replace(/_/g, '-'),
          username,
          password,
        } as unknown as KafkaConfig['sasl'];
      }
    }

    const mechanism = readText(process.env.KAFKA_SASL_MECHANISM);
    const username = readText(process.env.KAFKA_SASL_USERNAME);
    const password =
      typeof process.env.KAFKA_SASL_PASSWORD === 'string'
        ? process.env.KAFKA_SASL_PASSWORD
        : undefined;

    if (
      mechanism !== undefined &&
      username !== undefined &&
      password !== undefined
    ) {
      return {
        mechanism: mechanism.toLowerCase().replace(/_/g, '-'),
        username,
        password,
      } as unknown as KafkaConfig['sasl'];
    }

    return undefined;
  }

  private resolveTopic(): string {
    const environmentTopic = readText(process.env.KAFKA_TOPIC);
    if (environmentTopic !== undefined) {
      return environmentTopic;
    }

    return (
      readTextSetting(this.settingsRecords(), ['topic', 'topicName']) ??
      'orders.events'
    );
  }

  private isIgnorableStopError(error: unknown): boolean {
    const reason = errorMessage(error);
    return /not\s+running|not\s+connected|disconnected|already\s+stopped|consumer.*stopped/i.test(
      reason,
    );
  }

  private isIgnorableDisconnectError(error: unknown): boolean {
    const reason = errorMessage(error);
    return /not\s+connected|disconnected|already\s+disconnected|consumer.*closed|connection.*closed/i.test(
      reason,
    );
  }
}