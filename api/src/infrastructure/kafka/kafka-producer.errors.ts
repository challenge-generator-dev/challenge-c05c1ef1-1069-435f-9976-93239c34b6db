export interface KafkaPublishErrorOptions {
  readonly cause?: unknown;
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly key?: string;
}

export interface KafkaPublishErrorContext {
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly key?: string;
}

export type KafkaPublishFailureContext = KafkaPublishErrorContext;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function looksLikeOptions(value: unknown): value is KafkaPublishErrorOptions {
  if (!isRecord(value)) {
    return false;
  }

  return (
    'cause' in value ||
    'topic' in value ||
    'eventId' in value ||
    'orderId' in value ||
    'key' in value
  );
}

/**
 * Acepta las dos formas de construcción usadas por los adaptadores:
 * new KafkaPublishError(message, { cause, ...contexto }) o
 * new KafkaPublishError(message, causaOriginal, { ...contexto }).
 */
export function normalizeKafkaPublishErrorOptions(
  optionsOrCause?: unknown,
  contextOrTopic?: unknown,
): KafkaPublishErrorOptions {
  const context: KafkaPublishErrorContext =
    typeof contextOrTopic === 'string'
      ? { topic: contextOrTopic }
      : isRecord(contextOrTopic)
        ? (contextOrTopic as KafkaPublishErrorContext)
        : {};

  if (looksLikeOptions(optionsOrCause)) {
    return {
      cause: optionsOrCause.cause,
      topic: readText(optionsOrCause.topic) ?? readText(context.topic),
      eventId: readText(optionsOrCause.eventId) ?? readText(context.eventId),
      orderId: readText(optionsOrCause.orderId) ?? readText(context.orderId),
      key: readText(optionsOrCause.key) ?? readText(context.key),
    };
  }

  return {
    cause: optionsOrCause,
    topic: readText(context.topic),
    eventId: readText(context.eventId),
    orderId: readText(context.orderId),
    key: readText(context.key),
  };
}

/**
 * Error de infraestructura para la publicación. La causa original del cliente
 * Kafka se conserva para que la capa de aplicación pueda inspeccionarla sin
 * perder la traza del broker.
 */
export class KafkaPublishError extends Error {
  override readonly name: string = 'KafkaPublishError';
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly key?: string;

  constructor(
    message: string,
    optionsOrCause?: unknown,
    contextOrTopic?: unknown,
  ) {
    const context = normalizeKafkaPublishErrorOptions(
      optionsOrCause,
      contextOrTopic,
    );

    super(message, { cause: context.cause });

    this.topic = context.topic;
    this.eventId = context.eventId;
    this.orderId = context.orderId;
    this.key = context.key;

    Object.setPrototypeOf(this, new.target.prototype);

    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, new.target);
    }
  }

  get hasBrokerCause(): boolean {
    return this.cause !== undefined && this.cause !== null;
  }

  describe(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      topic: this.topic,
      eventId: this.eventId,
      orderId: this.orderId,
      key: this.key,
    };
  }

  toJSON(): Record<string, unknown> {
    return this.describe();
  }
}

export function isKafkaPublishError(
  error: unknown,
): error is KafkaPublishError {
  return error instanceof KafkaPublishError;
}

export function toKafkaPublishError(
  error: unknown,
  context: KafkaPublishErrorContext = {},
): KafkaPublishError {
  if (error instanceof KafkaPublishError) {
    const hasContext =
      context.topic !== undefined ||
      context.eventId !== undefined ||
      context.orderId !== undefined ||
      context.key !== undefined;

    if (!hasContext) {
      return error;
    }

    return new KafkaPublishError(error.message, {
      cause: error.cause ?? error,
      topic: context.topic ?? error.topic,
      eventId: context.eventId ?? error.eventId,
      orderId: context.orderId ?? error.orderId,
      key: context.key ?? error.key,
    });
  }

  const reason =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'fallo desconocido del cliente Kafka';

  const message = context.topic
    ? `No fue posible publicar el evento en el topic "${context.topic}": ${reason}`
    : `No fue posible publicar el evento en Kafka: ${reason}`;

  return new KafkaPublishError(message, {
    cause: error,
    topic: readText(context.topic),
    eventId: readText(context.eventId),
    orderId: readText(context.orderId),
    key: readText(context.key),
  });
}

export {
  KafkaPublishError as KafkaProducerError,
  KafkaPublishError as OrderEventPublishError,
};

export default KafkaPublishError;