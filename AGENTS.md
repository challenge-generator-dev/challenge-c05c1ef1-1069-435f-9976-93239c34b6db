# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de un sistema de eventos en tiempo real con Kafka**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript 5.7 / NestJS 10 con KafkaJS 2.2 |
| Patron arquitectonico | Arquitectura hexagonal ligera con puertos y adaptadores: dominio y casos de uso sin dependencias de Kafka o HTTP, adaptadores Kafka para publicación/consumo y adaptadores HTTP REST/SSE para integración con el cliente. |
| Tiempo estimado | 10 horas |

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000, orderEventsStream: http://localhost:3000/orders/events/stream):
  - `POST /orders/events`
  - `GET /orders/events/stream`
- `client` expone http (api: http://localhost:3000, orderEventsStream: http://localhost:3000/orders/events/stream):
  - `POST /orders/events`
  - `GET /orders/events/stream`

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- express 5.3.0
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración del entorno de Kafka**: Aprovisionamiento verificable del topic desde api, utilizando el Kafka local provisto por infra-local.
- **Fase 2 — Publicación de eventos en Kafka**: Lógica implementada para publicar eventos en el topic de Kafka.
- **Fase 3 — Consumo de eventos en Kafka**: Lógica implementada para consumir eventos del topic de Kafka y reflejarlos en la interfaz de usuario.
- **Fase 4 — Integración y verificación del sistema**: Sistema integrado y verificado que muestra los eventos en tiempo real en la interfaz de usuario.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/infrastructure/kafka/kafka-order-event-producer.ts` — La pieza p3 (Serialización, particionado por clave y confirmación de publicación Kafka, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/interfaces/http/order-commands.controller.ts` — absorbida: fuga de la pieza p3
- [ ] `api/src/application/order-event-publisher.ts` — absorbida: fuga de la pieza p3
- [ ] `client/src/app/core/orders-live.store.ts` — La pieza p7 (Estado reactivo Angular, proyección de eventos y manejo del ciclo de conexión, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/app/infrastructure/sse-order-events.client.ts` — La pieza p8 (Integración de EventSource, deserialización y mapeo de errores de transporte, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/app/features/orders-live/orders-live.page.ts` — La pieza p9 (Presentación Angular del estado en vivo y verificación de integración, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración del entorno de Kafka | Aprovisionamiento idempotente y manejo de fallos de Kafka Admin | — | Con el Kafka local disponible, el aprovisionador crea el topic cuando falta y no lo duplica cuando ya existe con una configuración compatible.; Una configuración inválida o un administrador no disponible produce un error observable y no deja operaciones parciales ocultas. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Publicación de eventos en Kafka | Validación de eventos de dominio y delegación mediante puertos | — | Un OrderEvent válido se publica una sola vez en el topic configurado y utiliza orderId como clave del registro.; Los eventos inválidos no llegan al cliente Kafka y los fallos del puerto o del broker se propagan sin reintentos ocultos. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Publicación de eventos en Kafka | Serialización, particionado por clave y confirmación de publicación Kafka | `api/src/infrastructure/kafka/kafka-order-event-producer.ts:KafkaOrderEventProducer` | Un OrderEvent válido se publica una sola vez en el topic configurado y utiliza orderId como clave del registro.; Los eventos inválidos no llegan al cliente Kafka y los fallos del puerto o del broker se propagan sin reintentos ocultos. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Consumo de eventos en Kafka | Suscripción Kafka, deserialización y entrega controlada al núcleo | — | El consumidor entrega los eventos válidos al feed en orden de llegada y un payload malformado no modifica el estado.; El feed conserva el estado más reciente por orden y descarta actualizaciones atrasadas.; La tienda Angular recibe las actualizaciones del stream y conserva el último estado visible ante un error de conexión. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Consolidación de estado por orden y difusión tolerante a fallos | — | El consumidor entrega los eventos válidos al feed en orden de llegada y un payload malformado no modifica el estado.; El feed conserva el estado más reciente por orden y descarta actualizaciones atrasadas.; La tienda Angular recibe las actualizaciones del stream y conserva el último estado visible ante un error de conexión. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Exposición de eventos del servidor y limpieza del ciclo de vida del stream | — | El consumidor entrega los eventos válidos al feed en orden de llegada y un payload malformado no modifica el estado.; El feed conserva el estado más reciente por orden y descarta actualizaciones atrasadas.; La tienda Angular recibe las actualizaciones del stream y conserva el último estado visible ante un error de conexión. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Estado reactivo Angular, proyección de eventos y manejo del ciclo de conexión | `client/src/app/core/orders-live.store.ts:OrdersLiveStore` | El consumidor entrega los eventos válidos al feed en orden de llegada y un payload malformado no modifica el estado.; El feed conserva el estado más reciente por orden y descarta actualizaciones atrasadas.; La tienda Angular recibe las actualizaciones del stream y conserva el último estado visible ante un error de conexión. | — | — |
| f4 — Integración y verificación del sistema | Integración de EventSource, deserialización y mapeo de errores de transporte | `client/src/app/infrastructure/sse-order-events.client.ts:SseOrderEventsClient` | La corrida e2e 20261211172423 publica un evento, lo consume mediante el grupo configurado y lo muestra en la página sin recargar.; La integración cubre payloads inválidos y pérdida de conexión sin borrar el último estado visible.; La página inicia y libera correctamente la suscripción durante su ciclo de vida. | — | — |
| f4 — Integración y verificación del sistema | Presentación Angular del estado en vivo y verificación de integración | — | La corrida e2e 20261211172423 publica un evento, lo consume mediante el grupo configurado y lo muestra en la página sin recargar.; La integración cubre payloads inválidos y pérdida de conexión sin borrar el último estado visible.; La página inicia y libera correctamente la suscripción durante su ciclo de vida. | — | — |

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (3)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `client/src/app/infrastructure/event-source-client.port.ts` — `EventSourceClientHandlers.onError`
      Se invoca `onError` sobre `EventSourceClientHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/app/infrastructure/event-source-client.port.ts` — `EventSourceClientHandlers.onOpen`
      Se invoca `onOpen` sobre `EventSourceClientHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/app/infrastructure/event-source-client.port.ts` — `EventSourceClientHandlers.onMessage`
      Se invoca `onMessage` sobre `EventSourceClientHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (60)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/domain/order-event.ts`
- `api/src/domain/order-state.ts`
- `api/src/domain/order-event.errors.ts`
- `api/src/application/ports/order-event-sink.port.ts`
- `api/src/application/ports/order-event-handler.port.ts`
- `api/src/application/ports/order-event-feed.port.ts`
- `api/src/infrastructure/kafka/kafka-topic-provisioner.ts`
- `api/src/infrastructure/kafka/kafka-order-event-producer.ts`
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/application/ports/order-publishing.port.ts`
- `api/src/interfaces/http/publish-order-event.request.ts`
- `api/src/interfaces/http/order-commands.controller.ts`
- `api/src/application/ports/kafka-admin-client.port.ts`
- `api/src/application/ports/kafka-producer-client.port.ts`
- `api/src/application/ports/kafka-consumer-client.port.ts`
- `api/src/infrastructure/kafka/topic-provisioning.models.ts`
- `api/src/infrastructure/kafka/topic-provisioning.errors.ts`
- `api/src/infrastructure/kafka/kafka-settings.ts`
- `api/src/infrastructure/kafka/kafka-producer.errors.ts`
- `api/src/infrastructure/kafka/kafkajs-admin.client.ts`
- `api/src/infrastructure/kafka/kafkajs-producer.client.ts`
- `api/src/infrastructure/kafka/kafkajs-consumer.client.ts`
- `api/src/infrastructure/kafka/orders-kafka.runtime.ts`
- `api/src/interfaces/http/http-error.filter.ts`
- `api/src/interfaces/http/server-event-sink.port.ts`
- `api/src/interfaces/http/sse-server-event-sink.ts`
- `api/src/interfaces/http/order-events.controller.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `api/src/application/order-event-publisher.ts`
- `api/src/application/order-event-feed.ts`
- `client/src/app/app.component.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/styles.css`
- `client/src/main.ts`
- `client/src/app/app.config.ts`
- `client/src/app/core/models/order-event.model.ts`
- `client/src/app/core/models/orders-live-state.model.ts`
- `client/src/app/core/models/orders-live-view-model.model.ts`
- `client/src/app/core/models/stream-endpoint-config.model.ts`
- `client/src/app/core/ports/order-events-gateway.port.ts`
- `client/src/app/core/ports/orders-live-store.port.ts`
- `client/src/app/core/orders-live.store.ts`
- `client/src/app/infrastructure/sse-order-events.client.ts`
- `client/src/app/infrastructure/orders-live-store.adapter.ts`
- `client/src/app/infrastructure/event-source-client.port.ts`
- `client/src/app/infrastructure/order-events-gateway.adapter.ts`
- `client/src/app/features/orders-live/orders-live.page.ts`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/domain` (presente)
- `api/src/application` (presente)
- `api/src/application/ports` (presente)
- `api/src/infrastructure` (presente)
- `api/src/infrastructure/kafka` (presente)
- `api/src/interfaces` (presente)
- `api/src/interfaces/http` (presente)
- `client` (presente)
- `client/src/app` (presente)
- `client/src/app/core` (presente)
- `client/src/app/core/models` (presente)
- `client/src/app/core/ports` (presente)
- `client/src/app/infrastructure` (presente)
- `client/src/app/features` (presente)
- `client/src/app/features/orders-live` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal ligera con puertos y adaptadores: dominio y casos de uso sin dependencias de Kafka o HTTP, adaptadores Kafka para publicación/consumo y adaptadores HTTP REST/SSE para integración con el cliente.**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
