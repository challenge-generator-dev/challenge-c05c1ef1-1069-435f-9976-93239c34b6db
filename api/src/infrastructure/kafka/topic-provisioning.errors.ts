/**
 * Errores del aprovisionamiento del topic.
 *
 * La distinción importa operativamente: una configuración inválida se corrige
 * antes de arrancar, mientras que un administrador no disponible es una falla
 * transitoria de infraestructura que debe conservar la causa original.
 */

export const TOPIC_PROVISIONING_ERROR_CODES = {
  INVALID_CONFIGURATION: 'INVALID_TOPIC_CONFIGURATION',
  ADMIN_UNAVAILABLE: 'KAFKA_ADMIN_UNAVAILABLE',
} as const;

export type TopicProvisioningErrorCode =
  (typeof TOPIC_PROVISIONING_ERROR_CODES)[keyof typeof TOPIC_PROVISIONING_ERROR_CODES];

export interface TopicProvisioningErrorOptions {
  readonly cause?: unknown;
  readonly topic?: string;
  readonly [key: string]: unknown;
}

export interface TopicProvisioningErrorDescription {
  readonly name: string;
  readonly code: TopicProvisioningErrorCode;
  readonly message: string;
  readonly topic?: string;
  readonly cause?: unknown;
  readonly field?: string;
  readonly value?: unknown;
  readonly operation?: string;
}

export class TopicProvisioningError extends Error {
  readonly code: TopicProvisioningErrorCode;
  readonly topic?: string;
  readonly cause?: unknown;

  constructor(
    message: string,
    code: TopicProvisioningErrorCode,
    options: TopicProvisioningErrorOptions = {},
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.code = code;
    this.topic =
      typeof options.topic === 'string' && options.topic.trim().length > 0
        ? options.topic
        : undefined;
    this.cause = options.cause;
  }

  describe(): TopicProvisioningErrorDescription {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      topic: this.topic,
      cause: this.cause,
    };
  }

  toJSON(): TopicProvisioningErrorDescription {
    return this.describe();
  }
}

export interface InvalidTopicConfigurationErrorOptions
  extends TopicProvisioningErrorOptions {
  readonly field?: string;
  readonly value?: unknown;
}

export interface KafkaAdminUnavailableErrorOptions
  extends TopicProvisioningErrorOptions {
  readonly operation?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeInvalidConfigurationOptions(
  input: unknown,
  value: unknown,
): InvalidTopicConfigurationErrorOptions {
  if (typeof input === 'string') {
    return { field: input, value };
  }

  if (isRecord(input)) {
    const options = input as InvalidTopicConfigurationErrorOptions;
    return {
      ...options,
      field: typeof options.field === 'string' ? options.field : undefined,
      value: options.value !== undefined ? options.value : value,
    };
  }

  return value === undefined ? {} : { value };
}

function normalizeAdminUnavailableOptions(
  input: unknown,
  cause: unknown,
): KafkaAdminUnavailableErrorOptions {
  if (typeof input === 'string') {
    return { topic: input, cause };
  }

  if (input instanceof Error) {
    return { cause: input };
  }

  if (isRecord(input)) {
    const options = input as KafkaAdminUnavailableErrorOptions;
    return {
      ...options,
      cause: options.cause !== undefined ? options.cause : cause,
    };
  }

  return { cause: input !== undefined ? input : cause };
}

export class InvalidTopicConfigurationError extends TopicProvisioningError {
  readonly field?: string;
  readonly value?: unknown;

  constructor(
    message: string,
    optionsOrField?:
      | InvalidTopicConfigurationErrorOptions
      | string
      | unknown,
    value?: unknown,
  ) {
    const options = normalizeInvalidConfigurationOptions(
      optionsOrField,
      value,
    );
    super(
      message,
      TOPIC_PROVISIONING_ERROR_CODES.INVALID_CONFIGURATION,
      options,
    );
    this.field = options.field;
    this.value = options.value;
  }

  override describe(): TopicProvisioningErrorDescription {
    return {
      ...super.describe(),
      field: this.field,
      value: this.value,
    };
  }
}

export class KafkaAdminUnavailableError extends TopicProvisioningError {
  readonly operation?: string;

  constructor(
    message: string,
    optionsOrCause?: KafkaAdminUnavailableErrorOptions | string | unknown,
    cause?: unknown,
  ) {
    const options = normalizeAdminUnavailableOptions(
      optionsOrCause,
      cause,
    );
    super(
      message,
      TOPIC_PROVISIONING_ERROR_CODES.ADMIN_UNAVAILABLE,
      options,
    );
    this.operation = options.operation;
  }

  override describe(): TopicProvisioningErrorDescription {
    return {
      ...super.describe(),
      operation: this.operation,
    };
  }
}

export function isTopicProvisioningError(
  error: unknown,
): error is TopicProvisioningError {
  return error instanceof TopicProvisioningError;
}

export function isInvalidTopicConfigurationError(
  error: unknown,
): error is InvalidTopicConfigurationError {
  return error instanceof InvalidTopicConfigurationError;
}

export function isKafkaAdminUnavailableError(
  error: unknown,
): error is KafkaAdminUnavailableError {
  return error instanceof KafkaAdminUnavailableError;
}

export {
  InvalidTopicConfigurationError as InvalidKafkaTopicConfigurationError,
  InvalidTopicConfigurationError as TopicConfigurationError,
  InvalidTopicConfigurationError as TopicProvisioningConfigurationError,
  KafkaAdminUnavailableError as KafkaAdminConnectionError,
};