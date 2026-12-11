import {
  DEFAULT_TOPIC_PARTITIONS,
  DEFAULT_TOPIC_PROVISIONING_TIMEOUT_MS,
  DEFAULT_TOPIC_REPLICATION_FACTOR,
} from './topic-provisioning.models';
import type {
  TopicConfigEntry,
  TopicProvisioningRequest,
} from './topic-provisioning.models';
import { InvalidTopicConfigurationError } from './topic-provisioning.errors';

/**
 * Configuración tipada del borde Kafka. Los valores por defecto permiten
 * levantar el reto contra el broker local sin definir ninguna variable.
 */

export const KAFKA_ENVIRONMENT_KEYS = {
  brokers: 'KAFKA_BROKERS',
  topic: 'KAFKA_TOPIC',
  groupId: 'KAFKA_GROUP_ID',
  clientId: 'KAFKA_CLIENT_ID',
  port: 'PORT',
} as const;

export const DEFAULT_KAFKA_BROKERS: readonly string[] = Object.freeze([
  'localhost:9092',
]);
export const DEFAULT_KAFKA_TOPIC = 'orders.events';
export const DEFAULT_KAFKA_GROUP_ID = 'orders-live-ui';
export const DEFAULT_KAFKA_CLIENT_ID = 'orders-live-ui-api';
export const DEFAULT_HTTP_PORT = 3000;
export const DEFAULT_KAFKA_TOPIC_PARTITIONS = DEFAULT_TOPIC_PARTITIONS;
export const DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR =
  DEFAULT_TOPIC_REPLICATION_FACTOR;

export type KafkaSaslMechanism =
  | 'plain'
  | 'scram-sha-256'
  | 'scram-sha-512';

export interface KafkaRetrySettings {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly initialRetryTimeMs: number;
  readonly maxRetryTime: number;
  readonly maxRetryTimeMs: number;
  readonly factor: number;
  readonly multiplier: number;
}

export interface KafkaSaslSettings {
  readonly mechanism: KafkaSaslMechanism;
  readonly username: string;
  readonly password: string;
}

export interface KafkaClientSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly connectionTimeout: number;
  readonly connectionTimeoutMs: number;
  readonly authenticationTimeout: number;
  readonly authenticationTimeoutMs: number;
  readonly requestTimeout: number;
  readonly requestTimeoutMs: number;
  readonly retry: KafkaRetrySettings;
  readonly ssl: boolean;
  readonly sasl?: KafkaSaslSettings;
}

export interface KafkaTopicSettings {
  readonly name: string;
  readonly topic: string;
  readonly numPartitions: number;
  readonly partitions: number;
  readonly replicationFactor: number;
  readonly configEntries: readonly TopicConfigEntry[];
  readonly waitForLeaders: boolean;
}

export interface KafkaProducerSettings {
  readonly clientId: string;
  readonly topic: string;
  readonly topicName: string;
  readonly acks: number;
  readonly acksMode: string;
  readonly timeout: number;
  readonly timeoutMs: number;
  readonly idempotent: boolean;
  readonly maxInFlightRequests: number;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaConsumerSettings {
  readonly clientId: string;
  readonly topic: string;
  readonly topicName: string;
  readonly groupId: string;
  readonly group: string;
  readonly fromBeginning: boolean;
  readonly sessionTimeout: number;
  readonly sessionTimeoutMs: number;
  readonly heartbeatInterval: number;
  readonly heartbeatIntervalMs: number;
  readonly maxWaitTimeInMs: number;
  readonly autoCommit: boolean;
  readonly autoCommitIntervalMs: number;
  readonly partitionsConsumedConcurrently: number;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
  readonly topicName: string;
  readonly groupId: string;
  readonly port: number;
  readonly httpPort: number;
  readonly client: KafkaClientSettings;
  readonly admin: KafkaClientSettings;
  readonly kafka: KafkaClientSettings;
  readonly retry: KafkaRetrySettings;
  readonly topicSettings: KafkaTopicSettings;
  readonly topicConfig: KafkaTopicSettings;
  readonly topicDefinition: KafkaTopicSettings;
  readonly provisioning: TopicProvisioningRequest;
  readonly topicProvisioning: TopicProvisioningRequest;
  readonly producer: KafkaProducerSettings;
  readonly consumer: KafkaConsumerSettings;
}

export type KafkaEnvironment =
  | NodeJS.ProcessEnv
  | Record<string, string | undefined>;

export class KafkaSettingsError extends Error {
  readonly variable?: string;
  readonly cause?: unknown;

  constructor(
    message: string,
    variable?: string,
    options?: { readonly cause?: unknown },
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = 'KafkaSettingsError';
    this.variable = variable;
    this.cause = options?.cause;
  }
}

export const KAFKA_SETTINGS_DEFAULTS = Object.freeze({
  brokers: DEFAULT_KAFKA_BROKERS,
  topic: DEFAULT_KAFKA_TOPIC,
  groupId: DEFAULT_KAFKA_GROUP_ID,
  clientId: DEFAULT_KAFKA_CLIENT_ID,
  port: DEFAULT_HTTP_PORT,
  numPartitions: DEFAULT_KAFKA_TOPIC_PARTITIONS,
  replicationFactor: DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR,
  fromBeginning: false,
});

function firstDefined(
  ...values: readonly (string | undefined)[]
): string | undefined {
  for (const value of values) {
    if (value !== undefined && value.trim().length > 0) {
      return value;
    }
  }

  return undefined;
}

function readOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function readTextWithDefault(
  value: string | undefined,
  fallback: string,
): string {
  return readOptionalText(value) ?? fallback;
}

function readTopic(value: string | undefined): string {
  if (value === undefined) {
    return DEFAULT_KAFKA_TOPIC;
  }

  const topic = value.trim();
  if (topic.length === 0) {
    throw new InvalidTopicConfigurationError(
      'KAFKA_TOPIC no puede estar vacío.',
      { field: 'topic', value },
    );
  }

  if (topic.length > 249 || !/^[a-zA-Z0-9._-]+$/.test(topic)) {
    throw new InvalidTopicConfigurationError(
      `KAFKA_TOPIC contiene un nombre inválido: ${topic}`,
      { field: 'topic', value, topic },
    );
  }

  return topic;
}

function parseBrokers(
  value: string | undefined,
): readonly string[] {
  const raw = readOptionalText(value) ?? DEFAULT_KAFKA_BROKERS.join(',');
  const brokers = raw
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  if (brokers.length === 0) {
    throw new KafkaSettingsError(
      'KAFKA_BROKERS debe contener al menos un broker.',
      KAFKA_ENVIRONMENT_KEYS.brokers,
    );
  }

  return Object.freeze(brokers);
}

function parsePositiveInteger(
  value: string | undefined,
  fallback: number,
  variable: string,
): number {
  const raw = readOptionalText(value);
  if (raw === undefined) {
    return fallback;
  }

  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new KafkaSettingsError(
      `${variable} debe ser un entero mayor que cero.`,
      variable,
    );
  }

  return parsed;
}

function parseNonNegativeInteger(
  value: string | undefined,
  fallback: number,
  variable: string,
): number {
  const raw = readOptionalText(value);
  if (raw === undefined) {
    return fallback;
  }

  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new KafkaSettingsError(
      `${variable} debe ser un entero mayor o igual que cero.`,
      variable,
    );
  }

  return parsed;
}

function parsePort(value: string | undefined): number {
  const raw = readOptionalText(value);
  if (raw === undefined) {
    return DEFAULT_HTTP_PORT;
  }

  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new KafkaSettingsError(
      'PORT debe ser un puerto TCP válido entre 1 y 65535.',
      KAFKA_ENVIRONMENT_KEYS.port,
    );
  }

  return port;
}

function parseBoolean(
  value: string | undefined,
  fallback: boolean,
  variable: string,
): boolean {
  const raw = readOptionalText(value)?.toLowerCase();
  if (raw === undefined) {
    return fallback;
  }

  if (['true', '1', 'yes', 'on'].includes(raw)) {
    return true;
  }

  if (['false', '0', 'no', 'off'].includes(raw)) {
    return false;
  }

  throw new KafkaSettingsError(
    `${variable} debe ser true o false.`,
    variable,
  );
}

function parseAcks(value: string | undefined): number {
  const raw = readOptionalText(value)?.toLowerCase();
  if (raw === undefined || raw === 'all') {
    return -1;
  }

  const parsed = Number(raw);
  if (![-1, 0, 1].includes(parsed)) {
    throw new KafkaSettingsError(
      'KAFKA_PRODUCER_ACKS debe ser all, -1, 0 o 1.',
      'KAFKA_PRODUCER_ACKS',
    );
  }

  return parsed;
}

function parseSaslMechanism(
  value: string | undefined,
): KafkaSaslMechanism | undefined {
  const mechanism = readOptionalText(value)?.toLowerCase();
  if (mechanism === undefined) {
    return undefined;
  }

  if (
    mechanism === 'plain' ||
    mechanism === 'scram-sha-256' ||
    mechanism === 'scram-sha-512'
  ) {
    return mechanism;
  }

  throw new KafkaSettingsError(
    `KAFKA_SASL_MECHANISM no soportado: ${mechanism}`,
    'KAFKA_SASL_MECHANISM',
  );
}

function parseConfigEntries(
  value: string | undefined,
): readonly TopicConfigEntry[] {
  const raw = readOptionalText(value);
  if (raw === undefined) {
    return Object.freeze([]);
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      return Object.freeze(
        parsed.map((entry: unknown, index: number) => {
          if (typeof entry !== 'object' || entry === null) {
            throw new KafkaSettingsError(
              `KAFKA_TOPIC_CONFIG_ENTRIES[${index}] no es válido.`,
              'KAFKA_TOPIC_CONFIG_ENTRIES',
            );
          }

          const record = entry as Record<string, unknown>;
          if (
            typeof record.name !== 'string' ||
            typeof record.value !== 'string'
          ) {
            throw new KafkaSettingsError(
              `KAFKA_TOPIC_CONFIG_ENTRIES[${index}] requiere name y value.`,
              'KAFKA_TOPIC_CONFIG_ENTRIES',
            );
          }

          return Object.freeze({
            name: record.name,
            value: record.value,
          });
        }),
      );
    }

    if (typeof parsed === 'object' && parsed !== null) {
      return Object.freeze(
        Object.entries(parsed as Record<string, unknown>).map(
          ([name, entryValue]) => {
            if (typeof entryValue !== 'string') {
              throw new KafkaSettingsError(
                `La configuración ${name} debe ser texto.`,
                'KAFKA_TOPIC_CONFIG_ENTRIES',
              );
            }

            return Object.freeze({ name, value: entryValue });
          },
        ),
      );
    }
  } catch (error) {
    if (error instanceof KafkaSettingsError) {
      throw error;
    }
  }

  const entries = raw.split(',').map((pair) => {
    const separator = pair.indexOf('=');
    if (separator <= 0) {
      throw new KafkaSettingsError(
        'KAFKA_TOPIC_CONFIG_ENTRIES debe ser JSON o pares clave=valor.',
        'KAFKA_TOPIC_CONFIG_ENTRIES',
      );
    }

    const name = pair.slice(0, separator).trim();
    const entryValue = pair.slice(separator + 1).trim();
    if (name.length === 0) {
      throw new KafkaSettingsError(
        'KAFKA_TOPIC_CONFIG_ENTRIES contiene una clave vacía.',
        'KAFKA_TOPIC_CONFIG_ENTRIES',
      );
    }

    return Object.freeze({ name, value: entryValue });
  });

  return Object.freeze(entries);
}

export function loadKafkaSettings(
  env: KafkaEnvironment = process.env,
): KafkaSettings {
  const brokers = parseBrokers(env.KAFKA_BROKERS);
  const topic = readTopic(env.KAFKA_TOPIC);
  const groupId = readTextWithDefault(
    env.KAFKA_GROUP_ID,
    DEFAULT_KAFKA_GROUP_ID,
  );
  const clientId = readTextWithDefault(
    env.KAFKA_CLIENT_ID,
    DEFAULT_KAFKA_CLIENT_ID,
  );
  const port = parsePort(env.PORT);

  const numPartitions = parsePositiveInteger(
    firstDefined(
      env.KAFKA_TOPIC_PARTITIONS,
      env.KAFKA_NUM_PARTITIONS,
      env.KAFKA_PARTITIONS,
    ),
    DEFAULT_KAFKA_TOPIC_PARTITIONS,
    'KAFKA_TOPIC_PARTITIONS',
  );
  const replicationFactor = parsePositiveInteger(
    firstDefined(
      env.KAFKA_TOPIC_REPLICATION_FACTOR,
      env.KAFKA_REPLICATION_FACTOR,
    ),
    DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR,
    'KAFKA_TOPIC_REPLICATION_FACTOR',
  );
  const configEntries = parseConfigEntries(
    env.KAFKA_TOPIC_CONFIG_ENTRIES,
  );

  const retries = parseNonNegativeInteger(
    env.KAFKA_RETRIES,
    5,
    'KAFKA_RETRIES',
  );
  const initialRetryTimeMs = parsePositiveInteger(
    env.KAFKA_RETRY_INITIAL_MS,
    300,
    'KAFKA_RETRY_INITIAL_MS',
  );
  const maxRetryTimeMs = parsePositiveInteger(
    env.KAFKA_RETRY_MAX_MS,
    30_000,
    'KAFKA_RETRY_MAX_MS',
  );
  const retry: KafkaRetrySettings = Object.freeze({
    retries,
    initialRetryTime: initialRetryTimeMs,
    initialRetryTimeMs,
    maxRetryTime: maxRetryTimeMs,
    maxRetryTimeMs,
    factor: 0.2,
    multiplier: 2,
  });

  const connectionTimeoutMs = parsePositiveInteger(
    env.KAFKA_CONNECTION_TIMEOUT_MS,
    1_000,
    'KAFKA_CONNECTION_TIMEOUT_MS',
  );
  const authenticationTimeoutMs = parsePositiveInteger(
    env.KAFKA_AUTHENTICATION_TIMEOUT_MS,
    1_000,
    'KAFKA_AUTHENTICATION_TIMEOUT_MS',
  );
  const requestTimeoutMs = parsePositiveInteger(
    env.KAFKA_REQUEST_TIMEOUT_MS,
    30_000,
    'KAFKA_REQUEST_TIMEOUT_MS',
  );

  const saslUsername = readOptionalText(env.KAFKA_SASL_USERNAME);
  const saslPassword = readOptionalText(env.KAFKA_SASL_PASSWORD);
  const saslMechanism = parseSaslMechanism(env.KAFKA_SASL_MECHANISM);
  if ((saslUsername === undefined) !== (saslPassword === undefined)) {
    throw new KafkaSettingsError(
      'KAFKA_SASL_USERNAME y KAFKA_SASL_PASSWORD deben definirse juntas.',
      'KAFKA_SASL_USERNAME',
    );
  }

  const sasl: KafkaSaslSettings | undefined =
    saslUsername !== undefined && saslPassword !== undefined
      ? Object.freeze({
          mechanism: saslMechanism ?? 'plain',
          username: saslUsername,
          password: saslPassword,
        })
      : undefined;

  const client: KafkaClientSettings = Object.freeze({
    clientId,
    brokers,
    connectionTimeout: connectionTimeoutMs,
    connectionTimeoutMs,
    authenticationTimeout: authenticationTimeoutMs,
    authenticationTimeoutMs,
    requestTimeout: requestTimeoutMs,
    requestTimeoutMs,
    retry,
    ssl: parseBoolean(env.KAFKA_SSL, false, 'KAFKA_SSL'),
    sasl,
  });

  const topicSettings: KafkaTopicSettings = Object.freeze({
    name: topic,
    topic,
    numPartitions,
    partitions: numPartitions,
    replicationFactor,
    configEntries,
    waitForLeaders: true,
  });

  const topicProvisioning: TopicProvisioningRequest = Object.freeze({
    topic,
    topicName: topic,
    name: topic,
    numPartitions,
    partitions: numPartitions,
    replicationFactor,
    replicas: replicationFactor,
    configEntries,
    configs: configEntries,
    waitForLeaders: true,
    timeoutMs: DEFAULT_TOPIC_PROVISIONING_TIMEOUT_MS,
  });

  const acks = parseAcks(
    firstDefined(env.KAFKA_PRODUCER_ACKS, env.KAFKA_ACKS),
  );
  const idempotent = parseBoolean(
    env.KAFKA_PRODUCER_IDEMPOTENT,
    acks === -1,
    'KAFKA_PRODUCER_IDEMPOTENT',
  );
  if (idempotent && acks !== -1) {
    throw new KafkaSettingsError(
      'KAFKA_PRODUCER_IDEMPOTENT requiere KAFKA_PRODUCER_ACKS=all.',
      'KAFKA_PRODUCER_IDEMPOTENT',
    );
  }

  const producerTimeoutMs = parsePositiveInteger(
    env.KAFKA_PRODUCER_TIMEOUT_MS,
    requestTimeoutMs,
    'KAFKA_PRODUCER_TIMEOUT_MS',
  );

  const producer: KafkaProducerSettings = Object.freeze({
    clientId,
    topic,
    topicName: topic,
    acks,
    acksMode: acks === -1 ? 'all' : String(acks),
    timeout: producerTimeoutMs,
    timeoutMs: producerTimeoutMs,
    idempotent,
    maxInFlightRequests: parsePositiveInteger(
      env.KAFKA_PRODUCER_MAX_IN_FLIGHT,
      5,
      'KAFKA_PRODUCER_MAX_IN_FLIGHT',
    ),
    retry,
  });

  const sessionTimeoutMs = parsePositiveInteger(
    env.KAFKA_SESSION_TIMEOUT_MS,
    30_000,
    'KAFKA_SESSION_TIMEOUT_MS',
  );
  const heartbeatIntervalMs = parsePositiveInteger(
    env.KAFKA_HEARTBEAT_INTERVAL_MS,
    3_000,
    'KAFKA_HEARTBEAT_INTERVAL_MS',
  );

  const consumer: KafkaConsumerSettings = Object.freeze({
    clientId,
    topic,
    topicName: topic,
    groupId,
    group: groupId,
    fromBeginning: parseBoolean(
      env.KAFKA_FROM_BEGINNING,
      false,
      'KAFKA_FROM_BEGINNING',
    ),
    sessionTimeout: sessionTimeoutMs,
    sessionTimeoutMs,
    heartbeatInterval: heartbeatIntervalMs,
    heartbeatIntervalMs,
    maxWaitTimeInMs: parsePositiveInteger(
      env.KAFKA_MAX_WAIT_TIME_MS,
      5_000,
      'KAFKA_MAX_WAIT_TIME_MS',
    ),
    autoCommit: parseBoolean(
      env.KAFKA_AUTO_COMMIT,
      true,
      'KAFKA_AUTO_COMMIT',
    ),
    autoCommitIntervalMs: parsePositiveInteger(
      env.KAFKA_AUTO_COMMIT_INTERVAL_MS,
      5_000,
      'KAFKA_AUTO_COMMIT_INTERVAL_MS',
    ),
    partitionsConsumedConcurrently: parsePositiveInteger(
      env.KAFKA_PARTITIONS_CONSUMED_CONCURRENTLY,
      1,
      'KAFKA_PARTITIONS_CONSUMED_CONCURRENTLY',
    ),
    retry,
  });

  return Object.freeze({
    clientId,
    brokers,
    topic,
    topicName: topic,
    groupId,
    port,
    httpPort: port,
    client,
    admin: client,
    kafka: client,
    retry,
    topicSettings,
    topicConfig: topicSettings,
    topicDefinition: topicSettings,
    provisioning: topicProvisioning,
    topicProvisioning,
    producer,
    consumer,
  });
}

export const readKafkaSettings = loadKafkaSettings;
export const loadKafkaConfig = loadKafkaSettings;
export const kafkaSettingsFromEnv = loadKafkaSettings;
export const kafkaSettingsFromEnvironment = loadKafkaSettings;

export type OrderKafkaSettings = KafkaSettings;
export type KafkaEnvironmentSettings = KafkaSettings;