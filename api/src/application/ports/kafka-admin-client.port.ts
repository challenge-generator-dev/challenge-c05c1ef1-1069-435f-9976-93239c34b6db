import type {
  KafkaTopicProvisioningResult,
  TopicProvisioningRequest,
  TopicDescription,
} from '../../infrastructure/kafka/topic-provisioning.models';

/**
 * Resultado opaco de una orden administrativa. El núcleo no necesita conocer
 * los metadatos que devuelve el broker; le basta con que la promesa se resuelva
 * cuando la operación quedó confirmada.
 */
export type KafkaAdminCommandResult = unknown;

/**
 * Capacidades de inspección opcionales para adaptadores y herramientas de
 * diagnóstico. Se separan del contrato mínimo para que un cliente de
 * aprovisionamiento no tenga que implementar operaciones que no utiliza.
 */
export interface KafkaTopicInspector {
  describeTopic(topic: string): Promise<TopicDescription | null>;

  listTopics(): Promise<readonly string[]>;
}

/**
 * Puerto de salida hacia la administración de Kafka.
 *
 * El aprovisionamiento de topics depende de esta abstracción y no de KafkaJS:
 * primero consulta la existencia del topic y solo emite la orden de creación
 * cuando corresponde. Los errores del broker se propagan para que el caso de
 * uso distinga una configuración inválida de una indisponibilidad temporal.
 */
export abstract class KafkaAdminClient {
  abstract topicExists(topic: string): Promise<boolean>;

  abstract createTopic(
    request: TopicProvisioningRequest,
  ): Promise<KafkaAdminCommandResult>;
}