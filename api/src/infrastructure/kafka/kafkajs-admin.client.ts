import { Injectable } from '@nestjs/common';
import { Admin, Kafka, KafkaConfig, logLevel } from 'kafkajs';

import { KafkaAdminClient } from '../../application/ports/kafka-admin-client.port';
import type { KafkaAdminCommandResult } from '../../application/ports/kafka-admin-client.port';
import type { KafkaClientSettings } from './kafka-settings';
import { KafkaAdminUnavailableError } from './topic-provisioning.errors';
import type {
  TopicDescription,
  TopicProvisioningRequest,
} from './topic-provisioning.models';

const DEFAULT_ADMIN_CLIENT_ID = 'orders-events-admin';
const DEFAULT_CONNECTION_TIMEOUT_MS = 3_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 5_000;
const DEFAULT_TOPIC_PARTITIONS = 1;
const DEFAULT_REPLICATION_FACTOR = 1;
const DEFAULT_TOPIC_OPERATION_TIMEOUT_MS = 10_000;

interface KafkaAdminSettingsShape {
  readonly clientId?: string;
  readonly brokers?: readonly string[] | string;
  readonly bootstrapServers?: readonly string[] | string;
  readonly connectionTimeoutMs?: number;
  readonly requestTimeoutMs?: number;
  readonly connectionTimeout?: number;
  readonly requestTimeout?: number;
  readonly ssl?: KafkaConfig['ssl'];
  readonly sasl?: KafkaConfig['sasl'];
  readonly logLevel?: KafkaConfig['logLevel'];
}

interface KafkaConfigEntry {
  readonly name: string;
  readonly value: string;
}

interface NormalizedTopicRequest {
  readonly topic: string;
  readonly numPartitions: number;
  readonly replicationFactor: number;
  readonly configEntries: KafkaConfigEntry[];
  readonly waitForLeaders: boolean;
  readonly timeoutMs: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readFirstText(
  source: Record<string, unknown>,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const text = readText(source[key]);

    if (text !== undefined) {
      return text;
    }
  }

  return undefined;
}

function readPositiveInteger(value: unknown): number | undefined {
  const numeric =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim().length > 0
        ? Number(value)
        : Number.NaN;

  return Number.isFinite(numeric) && numeric > 0
    ? Math.floor(numeric)
    : undefined;
}

function readFirstPositiveInteger(
  ...values: readonly unknown[]
): number | undefined {
  for (const value of values) {
    const numeric = readPositiveInteger(value);

    if (numeric !== undefined) {
      return numeric;
    }
  }

  return undefined;
}

function normalizeBrokers(value: unknown): string[] {
  const candidates = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];

  const brokers = candidates
    .map((candidate) => readText(candidate))
    .filter((candidate): candidate is string => candidate !== undefined);

  return [...new Set(brokers)];
}

function requireTopicName(topic: unknown): string {
  const name = readText(topic);

  if (name === undefined) {
    throw new Error('El nombre del topic debe ser un texto no vacío.');
  }

  return name;
}

function createAdminUnavailableError(
  message: string,
  cause: unknown,
): Error {
  const ErrorType = KafkaAdminUnavailableError as unknown as new (
    errorMessage: string,
    options?: { cause?: unknown },
  ) => Error;

  return new ErrorType(message, { cause });
}

function isUnknownTopicError(error: unknown): boolean {
  if (!isRecord(error)) {
    return false;
  }

  const message =
    typeof error.message === 'string' ? error.message : '';

  return (
    error.code === 3 ||
    error.type === 'UNKNOWN_TOPIC_OR_PARTITION' ||
    /unknown topic/i.test(message)
  );
}

function isTopicAlreadyExistsError(error: unknown): boolean {
  if (!isRecord(error)) {
    return false;
  }

  const message =
    typeof error.message === 'string' ? error.message : '';

  return (
    error.code === 36 ||
    error.type === 'TOPIC_ALREADY_EXISTS' ||
    /already exists/i.test(message)
  );
}

function readConfigEntries(value: unknown): KafkaConfigEntry[] {
  if (Array.isArray(value)) {
    const entries: KafkaConfigEntry[] = [];

    for (const candidate of value) {
      if (typeof candidate === 'string') {
        const separator = candidate.indexOf('=');

        if (separator > 0) {
          entries.push({
            name: candidate.slice(0, separator).trim(),
            value: candidate.slice(separator + 1).trim(),
          });
        }

        continue;
      }

      if (!isRecord(candidate)) {
        continue;
      }

      const name = readFirstText(candidate, ['name', 'key', 'configName']);
      const entryValue =
        readText(candidate.value) ??
        readText(candidate.configValue) ??
        readText(candidate.config);

      if (name !== undefined && entryValue !== undefined) {
        entries.push({ name, value: entryValue });
      }
    }

    return entries;
  }

  if (isRecord(value)) {
    return Object.entries(value)
      .filter(([, entryValue]) => entryValue !== undefined)
      .map(([name, entryValue]) => ({
        name,
        value: String(entryValue),
      }));
  }

  return [];
}

function inferReplicationFactor(partitions: readonly unknown[]): number {
  for (const partition of partitions) {
    if (isRecord(partition) && Array.isArray(partition.replicas)) {
      return Math.max(partition.replicas.length, 1);
    }
  }

  return DEFAULT_REPLICATION_FACTOR;
}

function toTopicDescription(metadata: unknown): TopicDescription | null {
  if (!isRecord(metadata)) {
    return null;
  }

  const name = readFirstText(metadata, ['name', 'topic', 'topicName']);

  if (name === undefined) {
    return null;
  }

  const partitions = Array.isArray(metadata.partitions)
    ? metadata.partitions
    : [];
  const partitionCount =
    readFirstPositiveInteger(
      metadata.partitionCount,
      metadata.numPartitions,
    ) ?? partitions.length;
  const replicationFactor =
    readPositiveInteger(metadata.replicationFactor) ??
    inferReplicationFactor(partitions);

  const description = {
    topic: name,
    topicName: name,
    name,
    partitions: partitionCount,
    partitionCount,
    numPartitions: partitionCount,
    replicationFactor,
    isInternal: metadata.isInternal === true,
    configEntries: readConfigEntries(
      metadata.configEntries ?? metadata.configs ?? metadata.config,
    ),
    raw: metadata,
  };

  return description as unknown as TopicDescription;
}

function normalizeTopicRequest(request: unknown): NormalizedTopicRequest {
  if (typeof request === 'string') {
    return {
      topic: requireTopicName(request),
      numPartitions: DEFAULT_TOPIC_PARTITIONS,
      replicationFactor: DEFAULT_REPLICATION_FACTOR,
      configEntries: [],
      waitForLeaders: true,
      timeoutMs: DEFAULT_TOPIC_OPERATION_TIMEOUT_MS,
    };
  }

  if (!isRecord(request)) {
    throw new Error(
      'La solicitud de aprovisionamiento del topic no es válida.',
    );
  }

  const topic = readFirstText(request, ['topic', 'topicName', 'name']);

  if (topic === undefined) {
    throw new Error(
      'La solicitud de aprovisionamiento no define el nombre del topic.',
    );
  }

  const timeoutMs =
    readFirstPositiveInteger(
      request.timeoutMs,
      request.timeout,
      request.operationTimeoutMs,
    ) ?? DEFAULT_TOPIC_OPERATION_TIMEOUT_MS;

  return {
    topic: requireTopicName(topic),
    numPartitions:
      readFirstPositiveInteger(
        request.numPartitions,
        request.partitions,
        request.partitionCount,
      ) ?? DEFAULT_TOPIC_PARTITIONS,
    replicationFactor:
      readFirstPositiveInteger(
        request.replicationFactor,
        request.replicas,
        request.replication,
      ) ?? DEFAULT_REPLICATION_FACTOR,
    configEntries: readConfigEntries(
      request.configEntries ?? request.configs,
    ),
    waitForLeaders: request.waitForLeaders !== false,
    timeoutMs,
  };
}

function extractTopicRequests(command: unknown): unknown[] {
  if (Array.isArray(command)) {
    return command;
  }

  if (isRecord(command) && Array.isArray(command.topics)) {
    return command.topics;
  }

  return command === undefined ? [] : [command];
}

/**
 * Adaptador KafkaJS del puerto de administración. Abre una única conexión de
 * forma perezosa, la comparte entre operaciones concurrentes y traduce los
 * fallos del broker a errores de disponibilidad del dominio.
 */
@Injectable()
export class KafkajsAdminClient extends KafkaAdminClient {
  private admin?: Admin;
  private connection?: Promise<Admin>;
  private connected = false;

  constructor(private readonly settings?: KafkaClientSettings | KafkaAdminSettingsShape) {
    super();
  }

  async topicExists(topic: string): Promise<boolean> {
    const name = requireTopicName(topic);

    return this.withAdmin('consultar la existencia del topic', async (admin) => {
      const existing = await admin.listTopics();
      return existing.includes(name);
    });
  }

  async createTopic(
    request: TopicProvisioningRequest,
  ): Promise<KafkaAdminCommandResult> {
    const normalized = normalizeTopicRequest(request);

    return this.withAdmin('crear el topic', async (admin) => {
      try {
        const created = await admin.createTopics({
          waitForLeaders: normalized.waitForLeaders,
          timeout: normalized.timeoutMs,
          topics: [
            {
              topic: normalized.topic,
              numPartitions: normalized.numPartitions,
              replicationFactor: normalized.replicationFactor,
              configEntries: normalized.configEntries,
            },
          ],
        });

        return { topic: normalized.topic, created };
      } catch (error) {
        if (isTopicAlreadyExistsError(error)) {
          return { topic: normalized.topic, created: false };
        }

        throw error;
      }
    });
  }

  async describeTopic(topic: string): Promise<TopicDescription | null> {
    const name = requireTopicName(topic);

    return this.withAdmin('describir el topic', async (admin) => {
      try {
        const [metadata] = (await admin.fetchTopicMetadata({ topics: [name] }))
          .topics;

        return toTopicDescription(metadata);
      } catch (error) {
        if (isUnknownTopicError(error)) {
          return null;
        }

        throw error;
      }
    });
  }

  async listTopics(): Promise<readonly string[]> {
    return this.withAdmin('listar los topics', (admin) => admin.listTopics());
  }

  async disconnect(): Promise<void> {
    const admin = this.admin;
    const pending = this.connection;

    this.admin = undefined;
    this.connection = undefined;
    this.connected = false;

    if (admin) {
      await this.safeDisconnect(admin);
      return;
    }

    if (pending) {
      try {
        await this.safeDisconnect(await pending);
      } catch {
        // La conexión nunca llegó a abrirse; no hay recursos que liberar.
      }
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
  }

  private async withAdmin<T>(
    operation: string,
    action: (admin: Admin) => Promise<T>,
  ): Promise<T> {
    try {
      const admin = await this.ensureConnected();
      return await action(admin);
    } catch (error) {
      if (error instanceof KafkaAdminUnavailableError) {
        throw error;
      }

      throw createAdminUnavailableError(
        `Kafka Admin no pudo ${operation}.`,
        error,
      );
    }
  }

  private async ensureConnected(): Promise<Admin> {
    if (this.connected && this.admin) {
      return this.admin;
    }

    if (!this.connection) {
      this.connection = this.openConnection().catch((error: unknown) => {
        this.connection = undefined;
        throw error;
      });
    }

    return this.connection;
  }

  private async openConnection(): Promise<Admin> {
    const admin = this.createAdmin();
    const timeoutMs = this.resolveConnectionTimeout();
    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
      await new Promise<void>((resolve, reject) => {
        timer = setTimeout(() => {
          reject(
            new Error(`La conexión con Kafka excedió ${timeoutMs} ms.`),
          );
        }, timeoutMs);

        if (typeof timer.unref === 'function') {
          timer.unref();
        }

        admin.connect().then(
          () => resolve(),
          (error: unknown) => reject(error),
        );
      });

      this.connected = true;
      return admin;
    } catch (error) {
      this.connected = false;
      await this.safeDisconnect(admin);

      if (this.admin === admin) {
        this.admin = undefined;
      }

      throw createAdminUnavailableError(
        'No fue posible establecer la conexión con Kafka Admin.',
        error,
      );
    } finally {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  }

  private createAdmin(): Admin {
    if (this.admin) {
      return this.admin;
    }

    this.admin = new Kafka(this.buildKafkaConfig()).admin();
    return this.admin;
  }

  private buildKafkaConfig(): KafkaConfig {
    const settings = (this.settings ?? {}) as unknown as KafkaAdminSettingsShape;
    const brokers = normalizeBrokers(
      settings.brokers ?? settings.bootstrapServers,
    );

    if (brokers.length === 0) {
      throw new Error(
        'KafkaAdminSettings no define brokers para el cliente administrador.',
      );
    }

    const config: KafkaConfig = {
      clientId: readText(settings.clientId) ?? DEFAULT_ADMIN_CLIENT_ID,
      brokers,
      connectionTimeout:
        readFirstPositiveInteger(
          settings.connectionTimeoutMs,
          settings.connectionTimeout,
        ) ?? DEFAULT_CONNECTION_TIMEOUT_MS,
      requestTimeout:
        readFirstPositiveInteger(
          settings.requestTimeoutMs,
          settings.requestTimeout,
        ) ?? DEFAULT_REQUEST_TIMEOUT_MS,
      retry: { retries: 0 },
      logLevel: settings.logLevel ?? logLevel.NOTHING,
    };

    if (settings.ssl !== undefined) {
      config.ssl = settings.ssl;
    }

    if (settings.sasl !== undefined) {
      config.sasl = settings.sasl;
    }

    return config;
  }

  private resolveConnectionTimeout(): number {
    const settings = (this.settings ?? {}) as unknown as KafkaAdminSettingsShape;

    return (
      readFirstPositiveInteger(
        settings.connectionTimeoutMs,
        settings.connectionTimeout,
      ) ?? DEFAULT_CONNECTION_TIMEOUT_MS
    );
  }

  private async safeDisconnect(admin: Admin): Promise<void> {
    try {
      await admin.disconnect();
    } catch {
      // El fallo original de conexión es el que debe conservarse como causa.
    }
  }
}

export {
  KafkajsAdminClient as KafkaJsAdminClient,
  KafkajsAdminClient as KafkaAdminClientAdapter,
};

export default KafkajsAdminClient;