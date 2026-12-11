import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { OrderEventFeedPort } from '../../application/ports/order-event-feed.port';
import type { OrderState } from '../../domain/order-state';
import { ServerEventSinkPort } from './server-event-sink.port';
import { createHttpServerEventChannel } from './sse-server-event-sink';

/**
 * Borde HTTP del feed en vivo.
 *
 * La instantánea se envía primero y después únicamente los cambios. Los
 * eventos que llegan mientras se reproduce la instantánea se retienen para no
 * perderlos ni alterar el orden.
 */
@Controller('orders')
export class OrderEventsController {
  constructor(
    private readonly orderEventFeed: OrderEventFeedPort,
    private readonly serverEventSink: ServerEventSinkPort,
  ) {}

  @Get('events/stream')
  streamOrderStates(
    @Req() request: Request,
    @Res() response: Response,
  ): void {
    if (response.writableEnded || response.destroyed) {
      return;
    }

    const channel = createHttpServerEventChannel(request, response);
    const session = this.serverEventSink.open(channel);

    let unsubscribe: (() => void) | null = null;
    let detachChannelClose: (() => void) | null = null;
    let closed = false;
    let replayingSnapshot = true;
    const pendingStates: OrderState[] = [];

    const cleanup = (): void => {
      if (closed) {
        return;
      }

      closed = true;

      if (detachChannelClose) {
        const detach = detachChannelClose;
        detachChannelClose = null;
        detach();
      }

      if (unsubscribe) {
        const stop = unsubscribe;
        unsubscribe = null;
        stop();
      }

      pendingStates.length = 0;
      session.close();
    };

    detachChannelClose = channel.onClose(cleanup);

    if (closed) {
      return;
    }

    unsubscribe = this.orderEventFeed.subscribe((state: OrderState) => {
      if (closed) {
        return;
      }

      if (replayingSnapshot) {
        pendingStates.push(state);
        return;
      }

      session.send(state);
    });

    if (closed) {
      unsubscribe();
      unsubscribe = null;
      return;
    }

    for (const state of this.orderEventFeed.snapshot()) {
      if (closed) {
        break;
      }

      session.send(state);
    }

    replayingSnapshot = false;

    for (const state of pendingStates.splice(0)) {
      if (closed) {
        break;
      }

      session.send(state);
    }
  }
}

export { OrderEventsController as OrdersEventStreamController };