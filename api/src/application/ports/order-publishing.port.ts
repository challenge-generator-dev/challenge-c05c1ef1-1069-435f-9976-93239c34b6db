import type { OrderEvent, OrderEventInput } from '../../domain/order-event';

/**
 * Solicitud que llega desde un adaptador de entrada una vez que el borde HTTP
 * convirtió y validó estructuralmente el cuerpo de la petición.
 */
export type OrderPublishingRequest = OrderEventInput;

/**
 * Puerto de entrada para publicar eventos de órdenes.
 *
 * La promesa se resuelve únicamente cuando el evento válido fue confirmado
 * por el broker. Los adaptadores HTTP no conocen Kafka, topics ni productores:
 * solo saben que una publicación confirmada devuelve el evento de dominio.
 */
export abstract class OrderPublishingPort {
  abstract publish(input: OrderPublishingRequest): Promise<OrderEvent>;

  publishEvent(input: OrderPublishingRequest): Promise<OrderEvent> {
    return this.publish(input);
  }
}

/**
 * Token opcional para escenarios donde se prefiere registrar el puerto con un
 * identificador explícito en lugar de usar la clase abstracta como token.
 */
export const ORDER_PUBLISHING_PORT = Symbol('ORDER_PUBLISHING_PORT');

export type OrderPublishingUseCase = OrderPublishingPort;
export type PublishOrderEventPort = OrderPublishingPort;