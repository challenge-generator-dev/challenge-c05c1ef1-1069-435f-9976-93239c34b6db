import type { KafkaConsumerSettings } from '../../infrastructure/kafka/kafka-settings';

/**
 * Mensaje entregado por el adaptador de consumo. Los valores binarios se
 * representan con Uint8Array para no acoplar el núcleo al tipo Buffer ni a las
 * estructuras internas de KafkaJS.
 */
export interface KafkaMessage {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: string | Uint8Array | null;
  readonly value: string | Uint8Array | null;
  readonly headers: Readonly<Record<string, unknown>>;
  readonly timestamp: string;
}

export type KafkaMessageHandler = (
  message: KafkaMessage,
) => void | Promise<void>;

/**
 * Ciclo de vida opcional del cliente concreto. El consumidor de aplicación
 * puede detenerse aunque el adaptador use connect/stop o disconnect.
 */
export interface KafkaConsumerLifecycle {
  connect(): Promise<void>;
  stop(): Promise<void>;
  disconnect(): Promise<void>;
}

/**
 * Puerto de entrada de bajo nivel para Kafka.
 *
 * La suscripción recibe la configuración ya resuelta y run entrega cada
 * mensaje en el orden en que el adaptador lo recibe. La deserialización y las
 * reglas de validación permanecen fuera del cliente: este contrato solo
 * transporta bytes y metadatos.
 */
export abstract class KafkaConsumerClient {
  abstract subscribe(settings: KafkaConsumerSettings): Promise<void>;

  abstract run(handler: KafkaMessageHandler): Promise<void>;
}