import { KafkaTopicProvisioner } from '../infrastructure/kafka/kafka-topic-provisioner';
import type { KafkaAdminClient } from '../application/ports/kafka-admin-client.port';
import {
  InvalidTopicConfigurationError,
  KafkaAdminUnavailableError,
} from '../infrastructure/kafka/topic-provisioning.errors';
import type {
  TopicProvisioningRequest,
  TopicProvisioningResult,
} from '../infrastructure/kafka/topic-provisioning.models';

class InMemoryKafkaAdminClient {
  readonly creationRequests: Array<{
    topic: string;
    partitions: number;
  }> = [];

  metadataCalls = 0;
  createCalls = 0;

  private readonly existingTopics = new Map<string, number>();
  private metadataFailure: Error | null = null;

  withExistingTopic(topic: string, partitions: number): this {
    this.existingTopics.set(topic, partitions);
    return this;
  }

  failMetadataWith(error: Error): this {
    this.metadataFailure = error;
    return this;
  }

  async topicExists(topic: string): Promise<boolean> {
    this.metadataCalls += 1;

    if (this.metadataFailure) {
      throw this.metadataFailure;
    }

    return this.existingTopics.has(topic);
  }

  async createTopic(request: {
    topic: string;
    partitions: number;
  }): Promise<void> {
    this.createCalls += 1;
    this.creationRequests.push({
      topic: request.topic,
      partitions: request.partitions,
    });
    this.existingTopics.set(request.topic, request.partitions);
  }
}

function request(
  overrides: { topic?: string; partitions?: number } = {},
): TopicProvisioningRequest {
  return {
    topic: 'orders.events',
    partitions: 3,
    ...overrides,
  } as unknown as TopicProvisioningRequest;
}

function resultView(result: TopicProvisioningResult): {
  created: boolean;
  ready: boolean;
} {
  return result as unknown as { created: boolean; ready: boolean };
}

function provisionerWith(admin: InMemoryKafkaAdminClient) {
  return new KafkaTopicProvisioner(
    admin as unknown as KafkaAdminClient,
  );
}

describe('KafkaTopicProvisioner', () => {
  it('crea el topic ausente con la configuración solicitada', async () => {
    const admin = new InMemoryKafkaAdminClient();
    const provisioner = provisionerWith(admin);

    const result = resultView(
      await provisioner.ensureTopic(request()),
    );

    expect(admin.creationRequests).toEqual([
      { topic: 'orders.events', partitions: 3 },
    ]);
    expect(admin.createCalls).toBe(1);
    expect(result.created).toBe(true);
    expect(result.ready).toBe(true);
  });

  it('no modifica un topic existente compatible', async () => {
    const admin = new InMemoryKafkaAdminClient().withExistingTopic(
      'orders.events',
      3,
    );
    const provisioner = provisionerWith(admin);

    const result = resultView(
      await provisioner.ensureTopic(request()),
    );

    expect(admin.createCalls).toBe(0);
    expect(admin.creationRequests).toEqual([]);
    expect(result.created).toBe(false);
    expect(result.ready).toBe(true);
  });

  it('rechaza una configuración inválida antes de llamar al cliente', async () => {
    const admin = new InMemoryKafkaAdminClient();
    const provisioner = provisionerWith(admin);

    await expect(
      provisioner.ensureTopic(request({ topic: '   ' })),
    ).rejects.toBeInstanceOf(InvalidTopicConfigurationError);

    await expect(
      provisioner.ensureTopic(request({ partitions: 0 })),
    ).rejects.toBeInstanceOf(InvalidTopicConfigurationError);

    expect(admin.metadataCalls).toBe(0);
    expect(admin.createCalls).toBe(0);
  });

  it('informa la indisponibilidad del administrador', async () => {
    const failure = new Error('metadata timeout');
    const admin = new InMemoryKafkaAdminClient().failMetadataWith(
      failure,
    );
    const provisioner = provisionerWith(admin);

    let captured: unknown;

    try {
      await provisioner.ensureTopic(request());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(KafkaAdminUnavailableError);
    expect((captured as { cause?: unknown }).cause).toBe(failure);
    expect(admin.createCalls).toBe(0);
  });
});