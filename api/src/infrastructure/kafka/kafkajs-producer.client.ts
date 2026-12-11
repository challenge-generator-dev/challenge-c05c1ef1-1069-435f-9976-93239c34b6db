import { Injectable, Logger } from '@nestjs/common';
import { Kafka, logLevel } from 'kafkajs';
import type {
  KafkaConfig,
  Message,
  Producer,
  ProducerRecord,
  RecordMetadata,
} from 'kafkajs';

import {
  KafkaProducerClient,
  type KafkaProducerRecord,
  type KafkaProducerDelivery,
} from '../../application/ports/kafka-producer-client.port';
import { KafkaPublishError } from './kafka-producer.errors';
import type { KafkaProducerSettings } from './kafka-settings';

type UnknownRecord = Record<string, unknown>;

interface ResolvedProducerSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
  readonly acks: number;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
  readonly retries: number;
  readonly maxInFlightRequests: number;
  readonly idempotent: boolean;
  readonly ssl: boolean;
  readonly sasl?: unknown;
}

const DEFAULT_BROKERS = ['localhost:9092'] as const;
const DEFAULT_TOPIC = 'orders.events';
const DEFAULT_CLIENT_ID = 'orders-events-api';
const DEFAULT_CONNECTION_TIMEOUT_MS = 10_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
const DEFAULT_RETRIES = 5;
const DEFAULT_MAX_IN_FLIGHT_REQUESTS = 5;

function asRecord(value: unknown): UnknownRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }

  return value as UnknownRecord;
}

function readText(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
}

function readBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') {
      return true;
    }
    if (normalized === 'false') {
      return false;
    }
  }

  return undefined;
}

function readBrokers(value: unknown): string[] | undefined {
  const source = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];

  const brokers = source
    .filter((broker): broker is string => typeof broker === 'string')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : undefined;
}

function normalizeAcks(value: unknown): number {
  if (typeof value === 'number' && [-1, 0, 1].includes(value)) {
    return value;
  }

  const normalized = readText(value)?.toLowerCase();

  if (normalized === 'all' || normalized === '-1') {
    return -1;
  }

  if (normalized === '0' || normalized === 'none') {
    return 0;
  }

  if (normalized === '1' || normalized === 'leader') {
    return 1;
  }

  return -1;
}

function hasKafkaPublishErrorShape(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === 'KafkaPublishError' ||
      error.constructor?.name === 'KafkaPublishError')
  );
}

/**
 * Adaptador KafkaJS del puerto de salida de eventos. La conexión se abre de
 * forma perezosa y se comparte entre todas las publicaciones concurrentes.
 *
 * Las settings llegan por constructor: el módulo raíz instancia este adaptador
 * con `new KafkajsProducerClient(settings.producer)`, así que no se depende de
 * ningún token de inyección que el contenedor deba resolver al arrancar.
 */
@Injectable()
export class KafkajsProducerClient extends KafkaProducerClient {
  private readonly logger = new Logger(KafkajsProducerClient.name);
  private readonly resolvedSettings: ResolvedProducerSettings;
  private producerInstance?: Producer;
  private connectionPromise?: Promise<Producer>;

  constructor(private readonly settings: KafkaProducerSettings) {
    super();
    this.resolvedSettings = this.resolveSettings(settings);
  }

  /**
   * Garantiza que exista una única conexión activa. Si varios envíos llegan
   * mientras Kafka negocia la conexión, todos esperan la misma promesa.
   */
  async connect(): Promise<void> {
    await this.getProducer();
  }

  async send(record: KafkaProducerRecord): Promise<KafkaProducerDelivery> {
    const topic = this.resolveTopic(record);

    try {
      const producer = await this.getProducer();
      const producerRecord = this.toProducerRecord(record, topic);
      const metadata = await producer.send(producerRecord);

      return this.toConfirmation(metadata, topic);
    } catch (error) {
      if (hasKafkaPublishErrorShape(error)) {
        throw error;
      }

      throw this.createPublishError(
        `No se pudo publicar el evento en Kafka (topic=${topic})`,
        error,
      );
    }
  }

  async publish(record: KafkaProducerRecord): Promise<KafkaProducerDelivery> {
    return this.send(record);
  }

  async produce(record: KafkaProducerRecord): Promise<KafkaProducerDelivery> {
    return this.send(record);
  }

  /**
   * Cierra el productor de forma idempotente. Si la conexión todavía estaba
   * en curso, espera su resultado para no dejar sockets abiertos.
   */
  async disconnect(): Promise<void> {
    const activeProducer = this.producerInstance;
    const pendingConnection = this.connectionPromise;

    this.producerInstance = undefined;
    this.connectionPromise = undefined;

    if (activeProducer) {
      await this.safeDisconnect(activeProducer);
      return;
    }

    if (!pendingConnection) {
      return;
    }

    try {
      const producer = await pendingConnection;
      await this.safeDisconnect(producer);
    } catch {
      // La conexión falló antes de completarse; no hay recursos que liberar.
    }
  }

  async close(): Promise<void> {
    await this.disconnect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.disconnect();
  }

  private async getProducer(): Promise<Producer> {
    if (this.producerInstance) {
      return this.producerInstance;
    }

    if (!this.connectionPromise) {
      const pendingConnection = this.openConnection();
      this.connectionPromise = pendingConnection;

      pendingConnection.catch(() => {
        if (this.connectionPromise === pendingConnection) {
          this.connectionPromise = undefined;
        }
      });
    }

    return this.connectionPromise;
  }

  private async openConnection(): Promise<Producer> {
    const producer = this.createKafka().producer({
      allowAutoTopicCreation: false,
      idempotent: this.resolvedSettings.idempotent,
      maxInFlightRequests: this.resolvedSettings.maxInFlightRequests,
      retry: { retries: this.resolvedSettings.retries },
    });

    await producer.connect();
    this.producerInstance = producer;
    this.logger.log(
      `Productor Kafka conectado (clientId=${this.resolvedSettings.clientId}, topic=${this.resolvedSettings.topic})`,
    );

    return producer;
  }

  private createKafka(): Kafka {
    const config: KafkaConfig = {
      clientId: this.resolvedSettings.clientId,
      brokers: [...this.resolvedSettings.brokers],
      connectionTimeout: this.resolvedSettings.connectionTimeoutMs,
      requestTimeout: this.resolvedSettings.requestTimeoutMs,
      retry: { retries: this.resolvedSettings.retries },
      logLevel: logLevel.WARN,
    };

    if (this.resolvedSettings.ssl) {
      config.ssl = true;
    }

    if (this.resolvedSettings.sasl !== undefined) {
      config.sasl = this.resolvedSettings.sasl as KafkaConfig['sasl'];
    }

    return new Kafka(config);
  }

  private resolveSettings(settings: KafkaProducerSettings): ResolvedProducerSettings {
    const source = asRecord(settings);
    const retry = asRecord(source.retry);

    return {
      clientId:
        readText(source.clientId) ??
        readText(process.env.KAFKA_CLIENT_ID) ??
        DEFAULT_CLIENT_ID,
      brokers:
        readBrokers(source.brokers) ??
        readBrokers(process.env.KAFKA_BROKERS) ??
        [...DEFAULT_BROKERS],
      topic:
        readText(source.topic) ??
        readText(source.topicName) ??
        DEFAULT_TOPIC,
      acks: normalizeAcks(source.acks ?? source.acksMode),
      connectionTimeoutMs:
        readNumber(source.connectionTimeoutMs) ??
        readNumber(source.connectionTimeout) ??
        DEFAULT_CONNECTION_TIMEOUT_MS,
      requestTimeoutMs:
        readNumber(source.timeoutMs) ??
        readNumber(source.timeout) ??
        DEFAULT_REQUEST_TIMEOUT_MS,
      retries: readNumber(retry.retries) ?? DEFAULT_RETRIES,
      maxInFlightRequests:
        readNumber(source.maxInFlightRequests) ??
        DEFAULT_MAX_IN_FLIGHT_REQUESTS,
      idempotent: readBoolean(source.idempotent) ?? false,
      ssl: readBoolean(source.ssl) ?? false,
      sasl: source.sasl,
    };
  }

  private resolveTopic(record: KafkaProducerRecord): string {
    const source = asRecord(record);

    return (
      readText(source.topic) ??
      readText(source.topicName) ??
      this.resolvedSettings.topic
    );
  }

  private toProducerRecord(
    record: KafkaProducerRecord,
    topic: string,
  ): ProducerRecord {
    const source = asRecord(record);
    const rawMessages =
      Array.isArray(source.messages) && source.messages.length > 0
        ? source.messages
        : [source];

    return {
      topic,
      acks: this.resolvedSettings.acks,
      timeout: this.resolvedSettings.requestTimeoutMs,
      messages: rawMessages.map((message) => this.toMessage(message)),
    };
  }

  private toMessage(input: unknown): Message {
    const source = asRecord(input);
    const message: Message = {
      value: this.serializeValue(
        source.value ?? source.payload ?? source.body ?? '',
      ),
    };

    const rawKey = source.key ?? source.partitionKey;
    if (rawKey !== undefined && rawKey !== null) {
      message.key = this.serializeKey(rawKey);
    }

    const partition = readNumber(source.partition);
    if (partition !== undefined) {
      message.partition = partition;
    }

    if (
      typeof source.headers === 'object' &&
      source.headers !== null &&
      !Array.isArray(source.headers)
    ) {
      message.headers = source.headers as Message['headers'];
    }

    const timestamp = readText(source.timestamp);
    if (timestamp !== undefined) {
      message.timestamp = timestamp;
    }

    return message;
  }

  private serializeValue(value: unknown): string | Buffer | null {
    if (value === undefined || value === null) {
      return null;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (Buffer.isBuffer(value)) {
      return value;
    }

    if (value instanceof Uint8Array) {
      return Buffer.from(value);
    }

    if (typeof value === 'object') {
      const serialized = JSON.stringify(value);
      return serialized === undefined ? String(value) : serialized;
    }

    return String(value);
  }

  private serializeKey(value: unknown): string | Buffer {
    if (Buffer.isBuffer(value)) {
      return value;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (value instanceof Uint8Array) {
      return Buffer.from(value);
    }

    if (typeof value === 'object') {
      const serialized = JSON.stringify(value);
      return serialized === undefined ? String(value) : serialized;
    }

    return String(value);
  }

  private toConfirmation(
    metadata: readonly RecordMetadata[],
    requestedTopic: string,
  ): KafkaProducerDelivery {
    const first = metadata[0];
    const topic = first?.topicName ?? requestedTopic;
    const offset = first?.offset ?? '0';

    const confirmation = {
      acknowledged: true,
      success: true,
      topic,
      topicName: topic,
      partition: first?.partition ?? 0,
      offset,
      timestamp: first?.timestamp ?? null,
      baseOffset: first?.baseOffset ?? offset,
      logAppendTime: first?.logAppendTime ?? null,
      logStartOffset: first?.logStartOffset ?? null,
      metadata,
    };

    return confirmation as unknown as KafkaProducerDelivery;
  }

  private createPublishError(message: string, cause: unknown): Error {
    const PublishError = KafkaPublishError as unknown as new (
      message: string,
      cause?: unknown,
    ) => Error;

    return new PublishError(message, cause);
  }

  private async safeDisconnect(producer: Producer): Promise<void> {
    try {
      await producer.disconnect();
      this.logger.log('Productor Kafka desconectado');
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Error al cerrar el productor Kafka: ${detail}`);
    }
  }
}

/** Referencia explícita al puerto que este adaptador satisface. */
export type KafkajsProducerClientPort = KafkaProducerClient;