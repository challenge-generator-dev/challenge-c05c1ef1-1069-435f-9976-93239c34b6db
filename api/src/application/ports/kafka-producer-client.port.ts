/**
 * Mensaje ya serializado por el adaptador de aplicación. La clave conserva el
 * orderId para que Kafka mantenga juntos, y en orden, los eventos de una misma
 * orden. El puerto no conoce tipos de KafkaJS.
 */
export interface KafkaProducerMessage {
  readonly key?: string | null;
  readonly value: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly timestamp?: string;
}

/**
 * Lote de registros que debe confirmarse como una unidad de publicación.
 */
export interface KafkaProducerRecord {
  readonly topic: string;
  readonly messages: readonly KafkaProducerMessage[];
  readonly acks?: number;
  readonly timeout?: number;
}

/**
 * Metadatos opcionales de entrega que un adaptador puede exponer sin filtrar
 * el tipo concreto del SDK.
 */
export interface KafkaProducerDelivery {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
}

/**
 * Puerto de salida de bajo nivel para publicación confirmada.
 *
 * La promesa de send solo se resuelve después de recibir el acuse del broker.
 * Un rechazo representa una publicación no confirmada y conserva la causa
 * original para que la capa de aplicación pueda traducirla sin ocultarla.
 */
export abstract class KafkaProducerClient {
  abstract send(record: KafkaProducerRecord): Promise<unknown>;
}