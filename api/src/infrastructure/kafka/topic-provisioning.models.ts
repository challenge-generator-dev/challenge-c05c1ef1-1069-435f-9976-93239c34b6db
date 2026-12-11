/**
 * Modelos compartidos por el aprovisionamiento del topic de órdenes.
 *
 * El request admite los alias que usan los adaptadores (topic/topicName y
 * numPartitions/partitions) para que la configuración pueda llegar desde
 * variables de entorno o desde una prueba en memoria sin transformaciones
 * adicionales. La normalización produce una única forma canónica antes de
 * contactar a Kafka.
 */

export interface TopicConfigEntry {
  readonly name: string;
  readonly value: string;
}

export type KafkaTopicConfigEntry = TopicConfigEntry;

export interface TopicProvisioningRequest {
  readonly topic?: string;
  readonly topicName?: string;
  readonly name?: string;
  readonly numPartitions?: number;
  readonly partitions?: number;
  readonly replicationFactor?: number;
  readonly replicas?: number;
  readonly configEntries?: readonly TopicConfigEntry[];
  readonly configs?: readonly TopicConfigEntry[];
  readonly waitForLeaders?: boolean;
  readonly timeoutMs?: number;
  readonly validateOnly?: boolean;
  readonly [key: string]: unknown;
}

/**
 * Forma canónica que consume el adaptador de administración. Después de
 * normalizar, el aprovisionador ya no tiene que decidir qué alias recibió.
 */
export interface TopicProvisioningConfig {
  readonly topic: string;
  readonly numPartitions: number;
  readonly replicationFactor: number;
  readonly configEntries: readonly TopicConfigEntry[];
  readonly waitForLeaders: boolean;
  readonly timeoutMs: number;
}

export interface TopicPartitionDescription {
  readonly partitionId?: number;
  readonly leader?: number;
  readonly replicas?: readonly number[];
  readonly isr?: readonly number[];
  readonly [key: string]: unknown;
}

export interface TopicProvisioningDescription {
  readonly topic?: string;
  readonly name?: string;
  readonly numPartitions?: number;
  readonly partitions?: number;
  readonly replicationFactor?: number;
  readonly configEntries?: readonly TopicConfigEntry[];
  readonly exists?: boolean;
  readonly partitionDetails?: readonly TopicPartitionDescription[];
  readonly [key: string]: unknown;
}

/**
 * Descripción de un topic tal como la devuelve el administrador de Kafka.
 * Los adaptadores la construyen a partir de la metadata del broker.
 */
export interface KafkaTopicDescription {
  readonly topic: string;
  readonly numPartitions: number;
  readonly replicationFactor: number;
  readonly configEntries: readonly TopicConfigEntry[];
  readonly partitionDetails?: readonly TopicPartitionDescription[];
  readonly [key: string]: unknown;
}

export type TopicProvisioningAction =
  | 'created'
  | 'verified'
  | 'existing'
  | 'unchanged';

/**
 * Resultado deliberadamente tolerante: los adaptadores pueden devolver la
 * descripción completa o solo el dato esencial (topic y si fue creado).
 */
export interface TopicProvisioningResult {
  readonly topic?: string;
  readonly topicName?: string;
  readonly name?: string;
  readonly created?: boolean;
  readonly alreadyExisted?: boolean;
  readonly existed?: boolean;
  readonly action?: TopicProvisioningAction;
  readonly numPartitions?: number;
  readonly partitions?: number;
  readonly replicationFactor?: number;
  readonly configEntries?: readonly TopicConfigEntry[];
  readonly description?: TopicProvisioningDescription;
  readonly [key: string]: unknown;
}

export type KafkaTopicProvisioningRequest = TopicProvisioningRequest;
export type KafkaTopicProvisioningResult = TopicProvisioningResult;
export type TopicProvisioningOutcome = TopicProvisioningResult;
export type TopicDescription = TopicProvisioningDescription;
export type NormalizedTopicProvisioningRequest = TopicProvisioningConfig;

export const DEFAULT_TOPIC_PARTITIONS = 1;
export const DEFAULT_TOPIC_REPLICATION_FACTOR = 1;
export const DEFAULT_TOPIC_PROVISIONING_TIMEOUT_MS = 10_000;

export function resolveTopicName(
  request: TopicProvisioningRequest | null | undefined,
): string | undefined {
  if (!request) {
    return undefined;
  }

  const candidate = request.topic ?? request.topicName ?? request.name;
  if (typeof candidate !== 'string') {
    return undefined;
  }

  const normalized = candidate.trim();
  return normalized.length > 0 ? normalized : undefined;
}

export function normalizeTopicConfigEntries(
  entries: readonly TopicConfigEntry[] | undefined,
): readonly TopicConfigEntry[] {
  if (!Array.isArray(entries)) {
    return Object.freeze([]);
  }

  const normalized: TopicConfigEntry[] = [];
  for (const entry of entries) {
    if (
      !entry ||
      typeof entry.name !== 'string' ||
      typeof entry.value !== 'string'
    ) {
      continue;
    }

    const name = entry.name.trim();
    if (name.length === 0) {
      continue;
    }

    normalized.push(Object.freeze({ name, value: entry.value }));
  }

  return Object.freeze(normalized);
}

function firstPositiveInteger(...candidates: unknown[]): number {
  for (const candidate of candidates) {
    if (
      typeof candidate === 'number' &&
      Number.isInteger(candidate) &&
      candidate > 0
    ) {
      return candidate;
    }
  }

  return DEFAULT_TOPIC_PARTITIONS;
}

export function normalizeTopicProvisioningRequest(
  request: TopicProvisioningRequest | null | undefined,
  defaults: Partial<TopicProvisioningConfig> = {},
): TopicProvisioningConfig {
  const fallbackTopic =
    typeof defaults.topic === 'string' ? defaults.topic : '';
  const topic = resolveTopicName(request) ?? fallbackTopic;

  return Object.freeze({
    topic,
    numPartitions: firstPositiveInteger(
      request?.numPartitions,
      request?.partitions,
      defaults.numPartitions,
      DEFAULT_TOPIC_PARTITIONS,
    ),
    replicationFactor: firstPositiveInteger(
      request?.replicationFactor,
      request?.replicas,
      defaults.replicationFactor,
      DEFAULT_TOPIC_REPLICATION_FACTOR,
    ),
    configEntries: normalizeTopicConfigEntries(
      request?.configEntries ?? request?.configs ?? defaults.configEntries,
    ),
    waitForLeaders:
      request?.waitForLeaders ?? defaults.waitForLeaders ?? true,
    timeoutMs: firstPositiveInteger(
      request?.timeoutMs,
      defaults.timeoutMs,
      DEFAULT_TOPIC_PROVISIONING_TIMEOUT_MS,
    ),
  });
}

export function createTopicProvisioningResult(
  description: TopicProvisioningDescription,
  created: boolean,
): TopicProvisioningResult {
  const topic = description.topic ?? description.name ?? '';

  return Object.freeze({
    topic,
    topicName: topic,
    name: topic,
    created,
    alreadyExisted: !created,
    existed: true,
    action: created ? 'created' : 'verified',
    numPartitions:
      description.numPartitions ?? description.partitions ?? undefined,
    partitions:
      description.partitions ?? description.numPartitions ?? undefined,
    replicationFactor: description.replicationFactor,
    configEntries: description.configEntries,
    description,
  });
}