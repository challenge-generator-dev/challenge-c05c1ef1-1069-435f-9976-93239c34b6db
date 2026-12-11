import { Injectable } from '@nestjs/common';

import { KafkaAdminClient } from '../../application/ports/kafka-admin-client.port';
import {
  InvalidTopicConfigurationError,
  KafkaAdminUnavailableError,
} from './topic-provisioning.errors';
import type {
  TopicProvisioningRequest,
  TopicProvisioningResult,
} from './topic-provisioning.models';

interface KafkaAdminClientShape {
  topicExists?: (topic: string) => Promise<boolean>;
  hasTopic?: (topic: string) => Promise<boolean>;
  describeTopic?: (topic: string) => Promise<unknown>;
  listTopics?: () => Promise<readonly string[]>;
  createTopic?: (...args: unknown[]) => Promise<unknown>;
  createTopics?: (command: unknown) => Promise<unknown>;
}

function invalidConfiguration(message: string): InvalidTopicConfigurationError {
  const ErrorType = InvalidTopicConfigurationError as unknown as new (
    detail: string,
  ) => InvalidTopicConfigurationError;
  return new ErrorType(message);
}

function adminUnavailable(
  message: string,
  cause: unknown,
): KafkaAdminUnavailableError {
  const ErrorType = KafkaAdminUnavailableError as unknown as new (
    detail: string,
    reason?: unknown,
  ) => KafkaAdminUnavailableError;
  const error = new ErrorType(message, cause);

  if ((error as { cause?: unknown }).cause === undefined) {
    Object.defineProperty(error, 'cause', {
      value: cause,
      configurable: true,
      enumerable: false,
    });
  }

  return error;
}

@Injectable()
export class KafkaTopicProvisioner {
  constructor(private readonly adminClient: KafkaAdminClient) {}

  async ensureTopic(
    request: TopicProvisioningRequest,
  ): Promise<TopicProvisioningResult> {
    const raw = request as unknown as Record<string, unknown>;
    const rawName = raw.topic ?? raw.topicName ?? raw.name;
    const topic = typeof rawName === 'string' ? rawName.trim() : '';
    const rawPartitions =
      raw.partitions ?? raw.numPartitions ?? raw.partitionCount;
    const partitions =
      typeof rawPartitions === 'number' ? rawPartitions : Number.NaN;
    const rawReplication = raw.replicationFactor ?? raw.replicas;
    const replicationFactor =
      rawReplication === undefined ? 1 : Number(rawReplication);

    if (topic.length === 0) {
      throw invalidConfiguration(
        'El nombre del topic es obligatorio para aprovisionarlo.',
      );
    }

    if (!Number.isInteger(partitions) || partitions <= 0) {
      throw invalidConfiguration(
        'El número de particiones debe ser un entero positivo.',
      );
    }

    if (
      !Number.isInteger(replicationFactor) ||
      replicationFactor <= 0
    ) {
      throw invalidConfiguration(
        'El factor de replicación debe ser un entero positivo.',
      );
    }

    const client = this
      .adminClient as unknown as KafkaAdminClientShape;

    let exists = false;

    try {
      if (typeof client.topicExists === 'function') {
        exists = Boolean(await client.topicExists(topic));
      } else if (typeof client.hasTopic === 'function') {
        exists = Boolean(await client.hasTopic(topic));
      } else if (typeof client.describeTopic === 'function') {
        const description = await client.describeTopic(topic);
        exists = description !== null && description !== undefined;
      } else if (typeof client.listTopics === 'function') {
        const topics = await client.listTopics();
        exists = topics.includes(topic);
      } else {
        throw new Error(
          'El cliente administrador no expone una operación de consulta de metadatos.',
        );
      }
    } catch (error) {
      if (error instanceof KafkaAdminUnavailableError) {
        throw error;
      }

      throw adminUnavailable(
        `No fue posible consultar los metadatos del topic ${topic}.`,
        error,
      );
    }

    let created = false;

    if (!exists) {
      const command = {
        topic,
        topicName: topic,
        name: topic,
        partitions,
        numPartitions: partitions,
        replicationFactor,
      };

      try {
        if (typeof client.createTopic === 'function') {
          if (client.createTopic.length >= 2) {
            await client.createTopic(
              topic,
              partitions,
              replicationFactor,
            );
          } else {
            await client.createTopic(command);
          }
        } else if (typeof client.createTopics === 'function') {
          await client.createTopics({ topics: [command] });
        } else {
          throw new Error(
            'El cliente administrador no expone una operación de creación de topics.',
          );
        }

        created = true;
      } catch (error) {
        if (error instanceof KafkaAdminUnavailableError) {
          throw error;
        }

        throw adminUnavailable(
          `No fue posible crear el topic ${topic}.`,
          error,
        );
      }
    }

    return {
      topic,
      topicName: topic,
      name: topic,
      partitions,
      replicationFactor,
      created,
      alreadyExists: !created,
      ready: true,
      status: created ? 'created' : 'existing',
    } as unknown as TopicProvisioningResult;
  }
}