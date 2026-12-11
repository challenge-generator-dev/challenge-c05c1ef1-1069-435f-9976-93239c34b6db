import { Module, type Provider } from '@nestjs/common';

import { OrderEventFeed } from './application/order-event-feed';
import { OrderEventPublisher } from './application/order-event-publisher';
import { OrderEventFeedPort } from './application/ports/order-event-feed.port';
import { OrderEventHandler } from './application/ports/order-event-handler.port';
import { OrderEventSink } from './application/ports/order-event-sink.port';
import { OrderPublishingPort } from './application/ports/order-publishing.port';
import { KafkaAdminClient } from './application/ports/kafka-admin-client.port';
import { KafkaConsumerClient } from './application/ports/kafka-consumer-client.port';
import { KafkaProducerClient } from './application/ports/kafka-producer-client.port';
import { KafkaOrderEventConsumer } from './infrastructure/kafka/kafka-order-event-consumer';
import { KafkaOrderEventProducer } from './infrastructure/kafka/kafka-order-event-producer';
import { loadKafkaSettings as loadOrdersKafkaSettings, type OrderKafkaSettings as OrdersKafkaSettings } from './infrastructure/kafka/kafka-settings';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';
import { KafkajsAdminClient } from './infrastructure/kafka/kafkajs-admin.client';
import { KafkajsConsumerClient } from './infrastructure/kafka/kafkajs-consumer.client';
import { KafkajsProducerClient } from './infrastructure/kafka/kafkajs-producer.client';
import { OrdersKafkaRuntime } from './infrastructure/kafka/orders-kafka.runtime';
import { HttpErrorFilter } from './interfaces/http/http-error.filter';
import { OrderCommandsController } from './interfaces/http/order-commands.controller';
import { OrderEventsController } from './interfaces/http/order-events.controller';
import { ServerEventSinkPort } from './interfaces/http/server-event-sink.port';
import { SseServerEventSink } from './interfaces/http/sse-server-event-sink';

export const ORDERS_KAFKA_SETTINGS = Symbol(
  'ORDERS_KAFKA_SETTINGS',
);

const configurationProviders: Provider[] = [
  {
    provide: ORDERS_KAFKA_SETTINGS,
    useFactory: (): OrdersKafkaSettings =>
      loadOrdersKafkaSettings(process.env),
  },
];

const kafkaAdapterProviders: Provider[] = [
  {
    provide: KafkaAdminClient,
    useFactory: (
      settings: OrdersKafkaSettings,
    ): KafkajsAdminClient =>
      new KafkajsAdminClient(settings.admin),
    inject: [ORDERS_KAFKA_SETTINGS],
  },
  {
    provide: KafkaProducerClient,
    useFactory: (
      settings: OrdersKafkaSettings,
    ): KafkajsProducerClient =>
      new KafkajsProducerClient(settings.producer),
    inject: [ORDERS_KAFKA_SETTINGS],
  },
  {
    provide: KafkaConsumerClient,
    useFactory: (
      settings: OrdersKafkaSettings,
    ): KafkajsConsumerClient =>
      new KafkajsConsumerClient(settings),
    inject: [ORDERS_KAFKA_SETTINGS],
  },
  {
    provide: KafkaTopicProvisioner,
    useFactory: (
      adminClient: KafkaAdminClient,
    ): KafkaTopicProvisioner =>
      new KafkaTopicProvisioner(adminClient),
    inject: [KafkaAdminClient],
  },
  {
    provide: KafkaOrderEventProducer,
    useFactory: (
      producerClient: KafkaProducerClient,
      settings: OrdersKafkaSettings,
    ): KafkaOrderEventProducer =>
      new KafkaOrderEventProducer(
        producerClient,
        settings.producer,
      ),
    inject: [KafkaProducerClient, ORDERS_KAFKA_SETTINGS],
  },
  {
    provide: OrderEventSink,
    useExisting: KafkaOrderEventProducer,
  },
  {
    provide: KafkaOrderEventConsumer,
    useFactory: (
      consumerClient: KafkaConsumerClient,
      settings: OrdersKafkaSettings,
      handler: OrderEventHandler,
    ): KafkaOrderEventConsumer =>
      new KafkaOrderEventConsumer(
        consumerClient,
        settings.consumer,
        handler,
      ),
    inject: [
      KafkaConsumerClient,
      ORDERS_KAFKA_SETTINGS,
      OrderEventHandler,
    ],
  },
];

const applicationProviders: Provider[] = [
  OrderEventFeed,
  {
    provide: OrderEventFeedPort,
    useExisting: OrderEventFeed,
  },
  {
    provide: OrderEventHandler,
    useExisting: OrderEventFeed,
  },
  {
    provide: OrderEventPublisher,
    useFactory: (
      sink: OrderEventSink,
    ): OrderEventPublisher => new OrderEventPublisher(sink),
    inject: [OrderEventSink],
  },
  {
    provide: OrderPublishingPort,
    useExisting: OrderEventPublisher,
  },
];

const httpProviders: Provider[] = [
  {
    provide: SseServerEventSink,
    useFactory: (): SseServerEventSink =>
      new SseServerEventSink(),
  },
  {
    provide: ServerEventSinkPort,
    useExisting: SseServerEventSink,
  },
  {
    provide: HttpErrorFilter,
    useFactory: (): HttpErrorFilter => new HttpErrorFilter(),
  },
];

const runtimeProviders: Provider[] = [
  {
    provide: OrdersKafkaRuntime,
    useFactory: (
      topicProvisioner: KafkaTopicProvisioner,
      orderEventConsumer: KafkaOrderEventConsumer,
      settings: OrdersKafkaSettings,
    ): OrdersKafkaRuntime =>
      new OrdersKafkaRuntime(
        topicProvisioner,
        orderEventConsumer,
        settings,
      ),
    inject: [
      KafkaTopicProvisioner,
      KafkaOrderEventConsumer,
      ORDERS_KAFKA_SETTINGS,
    ],
  },
];

@Module({
  controllers: [
    OrderCommandsController,
    OrderEventsController,
  ],
  providers: [
    ...configurationProviders,
    ...kafkaAdapterProviders,
    ...applicationProviders,
    ...httpProviders,
    ...runtimeProviders,
  ],
  exports: [
    OrderPublishingPort,
    OrderEventFeedPort,
    OrderEventHandler,
    OrderEventSink,
    OrdersKafkaRuntime,
  ],
})
export class AppModule {}