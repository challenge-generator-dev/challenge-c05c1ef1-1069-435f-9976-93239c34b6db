// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
} from '@nestjs/common';
import type { OrderEvent } from '../../domain/order-event';
import { OrderPublishingPort } from '../../application/ports/order-publishing.port';
import {
  isOrderEventValidationError,
  toOrderEventInput,
} from './publish-order-event.request';

export const ORDER_COMMANDS_ROUTE = 'orders';
export const PUBLISH_ORDER_EVENT_ROUTE = 'events';

/**
 * Adaptador HTTP de entrada para la publicación de eventos de orden.
 * Solo traduce la petición al caso de uso; no conoce Kafka.
 */
@Controller(ORDER_COMMANDS_ROUTE)
export class OrderCommandsController {
  constructor(
    @Inject(OrderPublishingPort)
    private readonly orderPublishing: OrderPublishingPort,
  ) {}

  /**
   * Responde 202 solo cuando el caso de uso devuelve la confirmación de
   * persistencia en Kafka. Si el broker no confirma, la promesa se rechaza
   * y el filtro global traduce el fallo.
   */
  @Post(PUBLISH_ORDER_EVENT_ROUTE)
  @HttpCode(HttpStatus.ACCEPTED)
  async publish(@Body() body: unknown): Promise<OrderEvent> {
    throw new Error('TODO(reto): publish');
  }

  private toInput(body: unknown) {
    try {
      return toOrderEventInput(body);
    } catch (error) {
      if (isOrderEventValidationError(error)) {
        throw this.invalidEvent(error);
      }

      throw error;
    }
  }

  private invalidEvent(error: Error): BadRequestException {
    return new BadRequestException({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      message: error.message,
    });
  }
}

export { OrderCommandsController as OrdersCommandController };