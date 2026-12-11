import type { OrderEvent } from '../../domain/order-event';

export type OrderEventSinkPublishResult = Promise<void>;

export interface OrderEventSinkContract {
  /**
   * Publica un evento que ya fue validado por el núcleo. La promesa solo se
   * resuelve cuando el adaptador obtiene la confirmación del broker.
   */
  publish(event: OrderEvent): OrderEventSinkPublishResult;
}

/**
 * Puerto de salida. El caso de uso no conoce Kafka, topics, particiones ni
 * clientes; únicamente sabe que un evento válido debe quedar confirmado.
 */
export abstract class OrderEventSink implements OrderEventSinkContract {
  abstract publish(event: OrderEvent): OrderEventSinkPublishResult;

  send(event: OrderEvent): OrderEventSinkPublishResult {
    return this.publish(event);
  }

  /**
   * Publicación secuencial para escenarios de inicialización o pruebas. Si un
   * evento falla, los siguientes no se envían y el error conserva su causa.
   */
  async publishAll(
    events: readonly OrderEvent[],
  ): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}

export { OrderEventSink as OrderEventSinkPort };

export type OrderEventPublisherSink = OrderEventSink;
export type OrderEventOutputPort = OrderEventSink;