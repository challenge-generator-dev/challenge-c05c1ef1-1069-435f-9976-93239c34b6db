import type { OrderEvent } from '../../domain/order-event';

export type OrderEventHandlerResult = void | Promise<void>;

export interface OrderEventHandlerContract {
  /**
   * Recibe un evento ya deserializado y validado. Los payloads malformados se
   * descartan en el adaptador de entrada y nunca llegan a este contrato.
   */
  handle(event: OrderEvent): OrderEventHandlerResult;
}

/**
 * Puerto de entrada implementado por el caso de uso que reacciona a eventos.
 * El consumidor de Kafka depende de esta abstracción, no del feed ni de HTTP.
 */
export abstract class OrderEventHandler
  implements OrderEventHandlerContract
{
  abstract handle(event: OrderEvent): OrderEventHandlerResult;

  handleEvent(event: OrderEvent): OrderEventHandlerResult {
    return this.handle(event);
  }

  async handleAll(events: readonly OrderEvent[]): Promise<void> {
    for (const event of events) {
      await this.handle(event);
    }
  }
}

export { OrderEventHandler as OrderEventHandlerPort };

export type OrderEventConsumerHandler = OrderEventHandler;
export type OrderEventInputPort = OrderEventHandler;