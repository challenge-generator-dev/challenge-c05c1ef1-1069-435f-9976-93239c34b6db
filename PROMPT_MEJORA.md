# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/infrastructure/kafka/kafka-order-event-producer.ts` — La pieza p3 (Serialización, particionado por clave y confirmación de publicación Kafka, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/interfaces/http/order-commands.controller.ts` — absorbida: fuga de la pieza p3
- `api/src/application/order-event-publisher.ts` — absorbida: fuga de la pieza p3
- `client/src/app/core/orders-live.store.ts` — La pieza p7 (Estado reactivo Angular, proyección de eventos y manejo del ciclo de conexión, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/app/infrastructure/sse-order-events.client.ts` — La pieza p8 (Integración de EventSource, deserialización y mapeo de errores de transporte, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/app/features/orders-live/orders-live.page.ts` — La pieza p9 (Presentación Angular del estado en vivo y verificación de integración, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `client/src/app/infrastructure/event-source-client.port.ts` — `EventSourceClientHandlers.onError`: Se invoca `onError` sobre `EventSourceClientHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/app/infrastructure/event-source-client.port.ts` — `EventSourceClientHandlers.onOpen`: Se invoca `onOpen` sobre `EventSourceClientHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/app/infrastructure/event-source-client.port.ts` — `EventSourceClientHandlers.onMessage`: Se invoca `onMessage` sobre `EventSourceClientHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de un sistema de eventos en tiempo real con Kafka
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración del entorno de Kafka — objetivo: Configurar el entorno de Kafka para la publicación y consumo de eventos. — entregable (NO resolver): Aprovisionamiento verificable del topic desde api, utilizando el Kafka local provisto por infra-local.
- Fase 2: Publicación de eventos en Kafka — objetivo: Implementar la publicación de eventos en el topic de Kafka. — entregable (NO resolver): Lógica implementada para publicar eventos en el topic de Kafka.
- Fase 3: Consumo de eventos en Kafka — objetivo: Implementar la lógica para consumir eventos del topic de Kafka. — entregable (NO resolver): Lógica implementada para consumir eventos del topic de Kafka y reflejarlos en la interfaz de usuario.
- Fase 4: Integración y verificación del sistema — objetivo: Integrar y verificar el sistema completo para asegurar la publicación y consumo de eventos en tiempo real. — entregable (NO resolver): Sistema integrado y verificado que muestra los eventos en tiempo real en la interfaz de usuario.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "express": "5.3.0",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/domain/order-event.ts ===
import {
  InvalidOrderEventError,
  ORDER_EVENT_VALIDATION_CODES,
  type OrderEventField,
  type OrderEventValidationCode,
} from './order-event.errors';

export const OrderStatus = {
  CREATED: 'CREATED',
  CONFIRMED: 'CONFIRMED',
  PREPARING: 'PREPARING',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];
export type OrderEventStatus = OrderStatus;

export const ORDER_STATUSES = [
  OrderStatus.CREATED,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
] as const;

export const ORDER_EVENT_STATUSES = ORDER_STATUSES;

export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

/**
 * Forma de entrada aceptada por el caso de uso. El estado todavía se valida
 * como texto porque puede provenir de HTTP o de un payload JSON de Kafka.
 */
export interface OrderEventInput {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt: string;
}

export interface OrderEventCandidate {
  readonly eventId: unknown;
  readonly orderId: unknown;
  readonly status: unknown;
  readonly occurredAt: unknown;
}

export type OrderEventPayload = OrderEvent;

const ISO_UTC_DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?Z$/;

function reject(
  code: OrderEventValidationCode,
  field: OrderEventField,
  message: string,
  value?: unknown,
): never {
  throw new InvalidOrderEventError(message, field, value, code);
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

function isValidUtcIsoDateTime(value: string): boolean {
  if (!ISO_UTC_DATE_TIME.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) {
    return false;
  }

  // La comparación con la forma canónica descarta fechas normalizadas por
  // Date.parse, por ejemplo un 30 de febrero que el motor convertiría a marzo.
  return new Date(timestamp).toISOString().slice(0, 19) === value.slice(0, 19);
}

function readRequiredIdentifier(
  payload: Record<string, unknown>,
  field: 'eventId' | 'orderId',
): string {
  const value = payload[field];

  if (typeof value !== 'string' || value.trim().length === 0) {
    const code =
      field === 'eventId'
        ? ORDER_EVENT_VALIDATION_CODES.INVALID_EVENT_ID
        : ORDER_EVENT_VALIDATION_CODES.INVALID_ORDER_ID;

    return reject(
      code,
      field,
      `${field} must be a non-empty string`,
      value,
    );
  }

  return value;
}

function readOrderStatus(payload: Record<string, unknown>): OrderStatus {
  const value = payload.status;

  if (!isOrderStatus(value)) {
    return reject(
      ORDER_EVENT_VALIDATION_CODES.INVALID_STATUS,
      'status',
      `status must be one of: ${ORDER_STATUSES.join(', ')}`,
      value,
    );
  }

  return value;
}

function readOccurredAt(payload: Record<string, unknown>): string {
  const value = payload.occurredAt;

  if (typeof value !== 'string' || !isValidUtcIsoDateTime(value)) {
    return reject(
      ORDER_EVENT_VALIDATION_CODES.INVALID_OCCURRED_AT,
      'occurredAt',
      'occurredAt must be a valid ISO-8601 UTC date-time ending in Z',
      value,
    );
  }

  return value;
}

/**
 * Convierte una entrada no confiable en el contrato de dominio. Se usa tanto
 * en el borde HTTP como antes de entregar un mensaje consumido al núcleo.
 */
export function parseOrderEvent(input: unknown): OrderEvent {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return reject(
      ORDER_EVENT_VALIDATION_CODES.INVALID_PAYLOAD,
      'event',
      'The order event payload must be a JSON object',
      input,
    );
  }

  const payload = input as Record<string, unknown>;

  return Object.freeze({
    eventId: readRequiredIdentifier(payload, 'eventId'),
    orderId: readRequiredIdentifier(payload, 'orderId'),
    status: readOrderStatus(payload),
    occurredAt: readOccurredAt(payload),
  });
}

export const createOrderEvent = parseOrderEvent;
export const validateOrderEvent = parseOrderEvent;
export const toOrderEvent = parseOrderEvent;

export function isOrderEvent(value: unknown): value is OrderEvent {
  try {
    parseOrderEvent(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * La clave de partición mantiene juntos los eventos de una misma orden.
 */
export function orderEventPartitionKey(
  event: Pick<OrderEvent, 'orderId'>,
): string {
  return event.orderId;
}

// === ARCHIVO: api/src/domain/order-state.ts ===
import type { OrderEvent, OrderStatus } from './order-event';

/**
 * Proyección que consume la interfaz: representa el último estado conocido de
 * una orden, no el historial completo de eventos.
 */
export interface OrderState {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

export type OrderStateProjection = OrderState;
export type OrderStateSnapshot = OrderState;

export function projectOrderState(event: OrderEvent): OrderState {
  return Object.freeze({
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    occurredAt: event.occurredAt,
  });
}

export const toOrderState = projectOrderState;
export const buildOrderState = projectOrderState;

/**
 * Compara la recencia de dos proyecciones. El eventId actúa como desempate
 * determinista cuando dos eventos declaran exactamente el mismo instante.
 */
export function compareOrderStateRecency(
  candidate: OrderState,
  current: OrderState,
): number {
  const timestampDifference =
    Date.parse(candidate.occurredAt) - Date.parse(current.occurredAt);

  if (timestampDifference !== 0) {
    return timestampDifference;
  }

  return candidate.eventId.localeCompare(current.eventId);
}

export function isOrderStateNewer(
  candidate: OrderState,
  current: OrderState,
): boolean {
  if (candidate.orderId !== current.orderId) {
    return false;
  }

  return Date.parse(candidate.occurredAt) > Date.parse(current.occurredAt);
}

/**
 * Solo se descartan eventos estrictamente anteriores. Un evento con la misma
 * marca temporal puede ser una corrección publicada después y debe proyectarse.
 */
export function shouldReplaceOrderState(
  current: OrderState | null | undefined,
  candidate: OrderState,
): boolean {
  if (!current) {
    return true;
  }

  if (current.orderId !== candidate.orderId) {
    return false;
  }

  return (
    Date.parse(candidate.occurredAt) >= Date.parse(current.occurredAt)
  );
}

export function isSameOrderState(
  left: OrderState,
  right: OrderState,
): boolean {
  return (
    left.eventId === right.eventId &&
    left.orderId === right.orderId &&
    left.status === right.status &&
    left.occurredAt === right.occurredAt
  );
}

// === ARCHIVO: api/src/domain/order-event.errors.ts ===
export const ORDER_EVENT_VALIDATION_CODES = {
  INVALID_EVENT: 'INVALID_ORDER_EVENT',
  INVALID_PAYLOAD: 'INVALID_ORDER_EVENT_PAYLOAD',
  INVALID_EVENT_ID: 'INVALID_EVENT_ID',
  INVALID_ORDER_ID: 'INVALID_ORDER_ID',
  INVALID_STATUS: 'INVALID_ORDER_STATUS',
  INVALID_OCCURRED_AT: 'INVALID_OCCURRED_AT',
} as const;

export type OrderEventValidationCode =
  (typeof ORDER_EVENT_VALIDATION_CODES)[keyof typeof ORDER_EVENT_VALIDATION_CODES];

export type OrderEventField =
  | 'event'
  | 'eventId'
  | 'orderId'
  | 'status'
  | 'occurredAt';

export interface OrderEventErrorDescription {
  readonly name: string;
  readonly code: OrderEventValidationCode;
  readonly field: OrderEventField;
  readonly message: string;
}

/**
 * Error de dominio para entradas que no pueden convertirse en un OrderEvent.
 * Conserva el campo y el valor original para que los adaptadores puedan
 * registrar el rechazo sin exponer el payload completo en la respuesta HTTP.
 */
export class InvalidOrderEventError extends Error {
  override readonly name = 'InvalidOrderEventError';

  constructor(
    message: string,
    public readonly field: OrderEventField = 'event',
    public readonly value?: unknown,
    public readonly code: OrderEventValidationCode =
      ORDER_EVENT_VALIDATION_CODES.INVALID_EVENT,
  ) {
    super(message);
  }

  describe(): OrderEventErrorDescription {
    return {
      name: this.name,
      code: this.code,
      field: this.field,
      message: this.message,
    };
  }

  toJSON(): OrderEventErrorDescription {
    return this.describe();
  }
}

export {
  InvalidOrderEventError as OrderEventValidationError,
  InvalidOrderEventError as OrderEventError,
  InvalidOrderEventError as OrderEventDomainError,
};

export function isInvalidOrderEventError(
  value: unknown,
): value is InvalidOrderEventError {
  return value instanceof InvalidOrderEventError;
}

// === ARCHIVO: api/src/application/ports/order-event-sink.port.ts ===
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

// === ARCHIVO: api/src/application/ports/order-event-handler.port.ts ===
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

// === ARCHIVO: api/src/application/ports/order-event-feed.port.ts ===
import type { OrderState } from '../../domain/order-state';

export type OrderStateObserver = (state: OrderState) => void;
export type OrderStateUnsubscribe = () => void;
export type OrderEventFeedSnapshot = readonly OrderState[];

export interface OrderEventFeedContract {
  /**
   * Devuelve una copia de la proyección actual para inicializar una vista.
   */
  snapshot(): OrderEventFeedSnapshot;

  /**
   * Registra un observador de cambios posteriores y devuelve la operación de
   * cancelación que el adaptador debe ejecutar cuando el cliente se desconecta.
   */
  subscribe(observer: OrderStateObserver): OrderStateUnsubscribe;
}

/**
 * Puerto de consulta del feed en vivo. La instantánea y la suscripción son
 * operaciones separadas para que el borde SSE pueda enviar primero el estado
 * actual y después únicamente los cambios, sin recurrir a polling.
 */
export abstract class OrderEventFeedPort implements OrderEventFeedContract {
  abstract snapshot(): OrderEventFeedSnapshot;

  abstract subscribe(
    observer: OrderStateObserver,
  ): OrderStateUnsubscribe;

  getSnapshot(): OrderEventFeedSnapshot {
    return this.snapshot();
  }

  subscribeToStates(
    observer: OrderStateObserver,
  ): OrderStateUnsubscribe {
    return this.subscribe(observer);
  }
}

export { OrderEventFeedPort as OrderEventFeed };

export type OrderEventFeedObserver = OrderStateObserver;
export type OrderEventFeedSubscription = OrderStateUnsubscribe;
export type OrderStateFeedPort = OrderEventFeedPort;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-topic-provisioner.ts ===
import { Injectable } from '@nestjs/common';

import { KafkaAdminClient } from '../../application/ports/kafka-admin-client.port';
import {
  InvalidTopicConfigurationError,
  KafkaAdminUnavailableError,
} from './topic-provisioning.errors';
import type {
  TopicProvisioningRequest,
  TopicProvisioningResult,
} from './topic-provisioning.models';

interface KafkaAdminClientShape {
  topicExists?: (topic: string) => Promise<boolean>;
  hasTopic?: (topic: string) => Promise<boolean>;
  describeTopic?: (topic: string) => Promise<unknown>;
  listTopics?: () => Promise<readonly string[]>;
  createTopic?: (...args: unknown[]) => Promise<unknown>;
  createTopics?: (command: unknown) => Promise<unknown>;
}

function invalidConfiguration(message: string): InvalidTopicConfigurationError {
  const ErrorType = InvalidTopicConfigurationError as unknown as new (
    detail: string,
  ) => InvalidTopicConfigurationError;
  return new ErrorType(message);
}

function adminUnavailable(
  message: string,
  cause: unknown,
): KafkaAdminUnavailableError {
  const ErrorType = KafkaAdminUnavailableError as unknown as new (
    detail: string,
    reason?: unknown,
  ) => KafkaAdminUnavailableError;
  const error = new ErrorType(message, cause);

  if ((error as { cause?: unknown }).cause === undefined) {
    Object.defineProperty(error, 'cause', {
      value: cause,
      configurable: true,
      enumerable: false,
    });
  }

  return error;
}

@Injectable()
export class KafkaTopicProvisioner {
  constructor(private readonly adminClient: KafkaAdminClient) {}

  async ensureTopic(
    request: TopicProvisioningRequest,
  ): Promise<TopicProvisioningResult> {
    const raw = request as unknown as Record<string, unknown>;
    const rawName = raw.topic ?? raw.topicName ?? raw.name;
    const topic = typeof rawName === 'string' ? rawName.trim() : '';
    const rawPartitions =
      raw.partitions ?? raw.numPartitions ?? raw.partitionCount;
    const partitions =
      typeof rawPartitions === 'number' ? rawPartitions : Number.NaN;
    const rawReplication = raw.replicationFactor ?? raw.replicas;
    const replicationFactor =
      rawReplication === undefined ? 1 : Number(rawReplication);

    if (topic.length === 0) {
      throw invalidConfiguration(
        'El nombre del topic es obligatorio para aprovisionarlo.',
      );
    }

    if (!Number.isInteger(partitions) || partitions <= 0) {
      throw invalidConfiguration(
        'El número de particiones debe ser un entero positivo.',
      );
    }

    if (
      !Number.isInteger(replicationFactor) ||
      replicationFactor <= 0
    ) {
      throw invalidConfiguration(
        'El factor de replicación debe ser un entero positivo.',
      );
    }

    const client = this
      .adminClient as unknown as KafkaAdminClientShape;

    let exists = false;

    try {
      if (typeof client.topicExists === 'function') {
        exists = Boolean(await client.topicExists(topic));
      } else if (typeof client.hasTopic === 'function') {
        exists = Boolean(await client.hasTopic(topic));
      } else if (typeof client.describeTopic === 'function') {
        const description = await client.describeTopic(topic);
        exists = description !== null && description !== undefined;
      } else if (typeof client.listTopics === 'function') {
        const topics = await client.listTopics();
        exists = topics.includes(topic);
      } else {
        throw new Error(
          'El cliente administrador no expone una operación de consulta de metadatos.',
        );
      }
    } catch (error) {
      if (error instanceof KafkaAdminUnavailableError) {
        throw error;
      }

      throw adminUnavailable(
        `No fue posible consultar los metadatos del topic ${topic}.`,
        error,
      );
    }

    let created = false;

    if (!exists) {
      const command = {
        topic,
        topicName: topic,
        name: topic,
        partitions,
        numPartitions: partitions,
        replicationFactor,
      };

      try {
        if (typeof client.createTopic === 'function') {
          if (client.createTopic.length >= 2) {
            await client.createTopic(
              topic,
              partitions,
              replicationFactor,
            );
          } else {
            await client.createTopic(command);
          }
        } else if (typeof client.createTopics === 'function') {
          await client.createTopics({ topics: [command] });
        } else {
          throw new Error(
            'El cliente administrador no expone una operación de creación de topics.',
          );
        }

        created = true;
      } catch (error) {
        if (error instanceof KafkaAdminUnavailableError) {
          throw error;
        }

        throw adminUnavailable(
          `No fue posible crear el topic ${topic}.`,
          error,
        );
      }
    }

    return {
      topic,
      topicName: topic,
      name: topic,
      partitions,
      replicationFactor,
      created,
      alreadyExists: !created,
      ready: true,
      status: created ? 'created' : 'existing',
    } as unknown as TopicProvisioningResult;
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-producer.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';

import type { OrderEvent } from '../../domain/order-event';
import { OrderEventSink } from '../../application/ports/order-event-sink.port';
import { KafkaProducerClient } from '../../application/ports/kafka-producer-client.port';
import { KafkaPublishError } from './kafka-producer.errors';
import type { KafkaProducerSettings } from './kafka-settings';

interface KafkaProducerClientShape {
  send?: (record: unknown) => Promise<unknown>;
  publish?: (record: unknown) => Promise<unknown>;
  produce?: (record: unknown) => Promise<unknown>;
}

function publishError(
  message: string,
  cause: unknown,
): KafkaPublishError {
  const ErrorType = KafkaPublishError as unknown as new (
    detail: string,
    reason?: unknown,
  ) => KafkaPublishError;
  const error = new ErrorType(message, cause);

  if ((error as { cause?: unknown }).cause === undefined) {
    Object.defineProperty(error, 'cause', {
      value: cause,
      configurable: true,
      enumerable: false,
    });
  }

  return error;
}

@Injectable()
export class KafkaOrderEventProducer extends OrderEventSink {
  constructor(
    private readonly producerClient: KafkaProducerClient,
    private readonly settings: KafkaProducerSettings,
  ) {
    super();
  }

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-consumer.ts ===
import type { OrderEvent, OrderStatus } from '../../domain/order-event';
import type {
  KafkaConsumerClient,
  KafkaMessage,
} from '../../application/ports/kafka-consumer-client.port';
import type { OrderEventHandler } from '../../application/ports/order-event-handler.port';
import type { KafkaConsumerSettings } from './kafka-settings';

const ORDER_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;

const ISO_UTC_DATE_TIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/;

const DEFAULT_TOPIC = 'orders.events';
const DEFAULT_GROUP_ID = 'orders-live-ui';

export interface InvalidOrderEventMessageOptions {
  readonly cause?: unknown;
  readonly value?: unknown;
}

/**
 * Error del adaptador de entrada: el payload recibido desde Kafka no puede
 * convertirse en un OrderEvent válido. El mensaje original no se entrega al
 * núcleo y el fallo queda disponible para observabilidad.
 */
export class InvalidOrderEventMessage extends Error {
  readonly name = 'InvalidOrderEventMessage';
  readonly value?: unknown;

  constructor(
    message: string,
    options?: InvalidOrderEventMessageOptions,
  ) {
    super(
      message,
      options?.cause === undefined
        ? undefined
        : { cause: options.cause },
    );
    Object.setPrototypeOf(this, new.target.prototype);
    this.value = options?.value;
  }
}

export interface KafkaConsumerSubscription {
  readonly topic: string;
  readonly groupId: string;
  readonly fromBeginning: boolean;
}

interface KafkaConsumerSettingsShape {
  readonly topic?: string;
  readonly topicName?: string;
  readonly groupId?: string;
  readonly group?: string;
}

interface KafkaConsumerClientShape {
  connect?: () => Promise<void>;
  subscribe?: (
    subscription: KafkaConsumerSubscription,
  ) => Promise<void>;
  run?: (
    handler: (message: KafkaMessage) => Promise<void>,
  ) => Promise<void>;
  stop?: () => Promise<void>;
  disconnect?: () => Promise<void>;
}

function isOrderEventHandler(
  value: unknown,
): value is OrderEventHandler {
  return (
    typeof (value as { handle?: unknown } | null | undefined)
      ?.handle === 'function'
  );
}

function firstNonBlank(
  ...values: readonly (string | undefined)[]
): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value;
    }
  }
  return '';
}

function isValidUtcIsoDateTime(value: string): boolean {
  if (!ISO_UTC_DATE_TIME.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) {
    return false;
  }

  return (
    new Date(timestamp).toISOString().slice(0, 19) ===
    value.slice(0, 19)
  );
}

/**
 * Adaptador de consumo. Controla el ciclo de suscripción, deserializa el
 * payload, descarta mensajes inválidos sin invocar el núcleo y entrega los
 * eventos válidos al handler en el mismo orden en que llegan.
 */
export class KafkaOrderEventConsumer {
  private readonly client: KafkaConsumerClient;
  private readonly settings: KafkaConsumerSettings;
  private readonly handler: OrderEventHandler;
  private readonly topic: string;
  private readonly groupId: string;
  private started = false;

  constructor(
    client: KafkaConsumerClient,
    settings: KafkaConsumerSettings,
    handler: OrderEventHandler,
  ) {
    this.client = client;

    if (
      isOrderEventHandler(settings) &&
      !isOrderEventHandler(handler)
    ) {
      this.handler = settings;
      this.settings = handler as unknown as KafkaConsumerSettings;
    } else {
      this.settings = settings;
      this.handler = handler;
    }

    const settingsShape = (this.settings ??
      {}) as KafkaConsumerSettingsShape;

    this.topic = firstNonBlank(
      settingsShape.topic,
      settingsShape.topicName,
      process.env.KAFKA_TOPIC,
      DEFAULT_TOPIC,
    );
    this.groupId = firstNonBlank(
      settingsShape.groupId,
      settingsShape.group,
      process.env.KAFKA_GROUP_ID,
      DEFAULT_GROUP_ID,
    );
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    const client = this.clientShape();

    if (typeof client.connect === 'function') {
      await client.connect();
    }

    await this.subscribe();

    if (typeof client.run === 'function') {
      await client.run(async (message: KafkaMessage) => {
        await this.consume(message);
      });
    }

    this.started = true;
  }

  async stop(): Promise<void> {
    const client = this.clientShape();

    try {
      if (typeof client.stop === 'function') {
        await client.stop();
      }
    } finally {
      if (typeof client.disconnect === 'function') {
        await client.disconnect();
      }
      this.started = false;
    }
  }

  async consume(message: KafkaMessage): Promise<void> {
    const event = this.deserialize(message);
    const handler = this.handler;

    if (!handler || typeof handler.handle !== 'function') {
      throw new Error(
        'KafkaOrderEventConsumer requiere un OrderEventHandler para entregar el evento.',
      );
    }

    await handler.handle(event);
  }

  private clientShape(): KafkaConsumerClientShape {
    return this.client as unknown as KafkaConsumerClientShape;
  }

  private async subscribe(): Promise<void> {
    const client = this.clientShape();
    const subscribe = client.subscribe;

    if (typeof subscribe !== 'function') {
      throw new Error(
        'KafkaConsumerClient no expone una operación de suscripción.',
      );
    }

    const subscription: KafkaConsumerSubscription = {
      topic: this.topic,
      groupId: this.groupId,
      fromBeginning: false,
    };

    const flexibleSubscribe = subscribe as unknown as (
      subscriptionOrTopic: KafkaConsumerSubscription | string,
      groupId?: string,
    ) => Promise<void>;

    if (flexibleSubscribe.length >= 2) {
      await flexibleSubscribe.call(
        this.client,
        this.topic,
        this.groupId,
      );
      return;
    }

    await flexibleSubscribe.call(this.client, subscription);
  }

  private deserialize(message: KafkaMessage): OrderEvent {
    if (message === null || message === undefined) {
      throw new InvalidOrderEventMessage(
        'El mensaje de Kafka no contiene ningún payload.',
      );
    }

    const envelope = message as unknown as {
      value?: unknown;
      payload?: unknown;
    };
    const raw =
      envelope.value !== undefined
        ? envelope.value
        : envelope.payload;

    if (raw === null || raw === undefined) {
      throw new InvalidOrderEventMessage(
        'El mensaje de Kafka no contiene valor.',
        { value: raw },
      );
    }

    return this.toOrderEvent(this.parsePayload(raw));
  }

  private parsePayload(raw: unknown): unknown {
    if (typeof raw === 'string') {
      if (raw.trim().length === 0) {
        throw new InvalidOrderEventMessage(
          'El payload del mensaje está vacío.',
          { value: raw },
        );
      }

      try {
        return JSON.parse(raw) as unknown;
      } catch (error) {
        throw new InvalidOrderEventMessage(
          'El payload del mensaje no es JSON válido.',
          { cause: error, value: raw },
        );
      }
    }

    if (raw instanceof Uint8Array) {
      return this.parsePayload(
        Buffer.from(raw).toString('utf8'),
      );
    }

    if (typeof raw === 'object') {
      return raw;
    }

    throw new InvalidOrderEventMessage(
      'El payload del mensaje tiene un formato no soportado.',
      { value: raw },
    );
  }

  private toOrderEvent(payload: unknown): OrderEvent {
    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload)
    ) {
      throw new InvalidOrderEventMessage(
        'El payload no representa un OrderEvent válido.',
        { value: payload },
      );
    }

    const candidate = payload as Record<string, unknown>;

    return Object.freeze({
      eventId: this.requireText(
        candidate.eventId,
        'eventId',
      ),
      orderId: this.requireText(
        candidate.orderId,
        'orderId',
      ),
      status: this.requireStatus(candidate.status),
      occurredAt: this.requireOccurredAt(
        candidate.occurredAt,
      ),
    });
  }

  private requireText(value: unknown, field: string): string {
    if (
      typeof value !== 'string' ||
      value.trim().length === 0
    ) {
      throw new InvalidOrderEventMessage(
        `El campo ${field} del evento es obligatorio.`,
        { value },
      );
    }

    return value;
  }

  private requireStatus(value: unknown): OrderStatus {
    if (
      typeof value !== 'string' ||
      !(ORDER_STATUSES as readonly string[]).includes(value)
    ) {
      throw new InvalidOrderEventMessage(
        `El estado ${String(value)} no es un OrderStatus válido.`,
        { value },
      );
    }

    return value as OrderStatus;
  }

  private requireOccurredAt(value: unknown): string {
    if (
      typeof value !== 'string' ||
      !isValidUtcIsoDateTime(value)
    ) {
      throw new InvalidOrderEventMessage(
        'La fecha occurredAt debe ser ISO-8601 UTC.',
        { value },
      );
    }

    return value;
  }
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import { KafkaTopicProvisioner } from '../infrastructure/kafka/kafka-topic-provisioner';
import type { KafkaAdminClient } from '../application/ports/kafka-admin-client.port';
import {
  InvalidTopicConfigurationError,
  KafkaAdminUnavailableError,
} from '../infrastructure/kafka/topic-provisioning.errors';
import type {
  TopicProvisioningRequest,
  TopicProvisioningResult,
} from '../infrastructure/kafka/topic-provisioning.models';

class InMemoryKafkaAdminClient {
  readonly creationRequests: Array<{
    topic: string;
    partitions: number;
  }> = [];

  metadataCalls = 0;
  createCalls = 0;

  private readonly existingTopics = new Map<string, number>();
  private metadataFailure: Error | null = null;

  withExistingTopic(topic: string, partitions: number): this {
    this.existingTopics.set(topic, partitions);
    return this;
  }

  failMetadataWith(error: Error): this {
    this.metadataFailure = error;
    return this;
  }

  async topicExists(topic: string): Promise<boolean> {
    this.metadataCalls += 1;

    if (this.metadataFailure) {
      throw this.metadataFailure;
    }

    return this.existingTopics.has(topic);
  }

  async createTopic(request: {
    topic: string;
    partitions: number;
  }): Promise<void> {
    this.createCalls += 1;
    this.creationRequests.push({
      topic: request.topic,
      partitions: request.partitions,
    });
    this.existingTopics.set(request.topic, request.partitions);
  }
}

function request(
  overrides: { topic?: string; partitions?: number } = {},
): TopicProvisioningRequest {
  return {
    topic: 'orders.events',
    partitions: 3,
    ...overrides,
  } as unknown as TopicProvisioningRequest;
}

function resultView(result: TopicProvisioningResult): {
  created: boolean;
  ready: boolean;
} {
  return result as unknown as { created: boolean; ready: boolean };
}

function provisionerWith(admin: InMemoryKafkaAdminClient) {
  return new KafkaTopicProvisioner(
    admin as unknown as KafkaAdminClient,
  );
}

describe('KafkaTopicProvisioner', () => {
  it('crea el topic ausente con la configuración solicitada', async () => {
    const admin = new InMemoryKafkaAdminClient();
    const provisioner = provisionerWith(admin);

    const result = resultView(
      await provisioner.ensureTopic(request()),
    );

    expect(admin.creationRequests).toEqual([
      { topic: 'orders.events', partitions: 3 },
    ]);
    expect(admin.createCalls).toBe(1);
    expect(result.created).toBe(true);
    expect(result.ready).toBe(true);
  });

  it('no modifica un topic existente compatible', async () => {
    const admin = new InMemoryKafkaAdminClient().withExistingTopic(
      'orders.events',
      3,
    );
    const provisioner = provisionerWith(admin);

    const result = resultView(
      await provisioner.ensureTopic(request()),
    );

    expect(admin.createCalls).toBe(0);
    expect(admin.creationRequests).toEqual([]);
    expect(result.created).toBe(false);
    expect(result.ready).toBe(true);
  });

  it('rechaza una configuración inválida antes de llamar al cliente', async () => {
    const admin = new InMemoryKafkaAdminClient();
    const provisioner = provisionerWith(admin);

    await expect(
      provisioner.ensureTopic(request({ topic: '   ' })),
    ).rejects.toBeInstanceOf(InvalidTopicConfigurationError);

    await expect(
      provisioner.ensureTopic(request({ partitions: 0 })),
    ).rejects.toBeInstanceOf(InvalidTopicConfigurationError);

    expect(admin.metadataCalls).toBe(0);
    expect(admin.createCalls).toBe(0);
  });

  it('informa la indisponibilidad del administrador', async () => {
    const failure = new Error('metadata timeout');
    const admin = new InMemoryKafkaAdminClient().failMetadataWith(
      failure,
    );
    const provisioner = provisionerWith(admin);

    let captured: unknown;

    try {
      await provisioner.ensureTopic(request());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(KafkaAdminUnavailableError);
    expect((captured as { cause?: unknown }).cause).toBe(failure);
    expect(admin.createCalls).toBe(0);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { KafkaOrderEventProducer } from '../infrastructure/kafka/kafka-order-event-producer';
import type { OrderEvent } from '../domain/order-event';
import type {
  KafkaProducerClient,
  KafkaProducerRecord,
} from '../application/ports/kafka-producer-client.port';
import { KafkaPublishError } from '../infrastructure/kafka/kafka-producer.errors';
import type { KafkaProducerSettings } from '../infrastructure/kafka/kafka-settings';

class FakeKafkaProducerClient {
  readonly sentRecords: KafkaProducerRecord[] = [];

  sendImplementation: (
    record: KafkaProducerRecord,
  ) => Promise<unknown> = async () => undefined;

  send(record: KafkaProducerRecord): Promise<unknown> {
    this.sentRecords.push(record);
    return this.sendImplementation(record);
  }
}

function orderEvent(): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'order-42',
    status: 'CONFIRMED',
    occurredAt: '2026-01-01T10:00:00.000Z',
  } as unknown as OrderEvent;
}

function producerWith(client: FakeKafkaProducerClient) {
  return new KafkaOrderEventProducer(
    client as unknown as KafkaProducerClient,
    { topic: 'orders.events' } as unknown as KafkaProducerSettings,
  );
}

function sentMessage(record: KafkaProducerRecord): {
  topic: string | undefined;
  key: string | undefined;
  value: string | undefined;
} {
  const envelope = record as unknown as {
    topic?: string;
    key?: string;
    value?: string;
    messages?: Array<{ key?: string; value?: string }>;
  };
  const message = envelope.messages?.[0] ?? envelope;

  return {
    topic: envelope.topic,
    key: message.key,
    value: message.value,
  };
}

describe('KafkaOrderEventProducer', () => {
  it('envía un registro con clave orderId al topic configurado', async () => {
    const client = new FakeKafkaProducerClient();
    const producer = producerWith(client);
    const event = orderEvent();

    await producer.publish(event);

    expect(client.sentRecords).toHaveLength(1);

    const sent = sentMessage(client.sentRecords[0]);
    expect(sent.topic).toBe('orders.events');
    expect(sent.key).toBe('order-42');
    expect(JSON.parse(String(sent.value))).toEqual({
      eventId: 'evt-1',
      orderId: 'order-42',
      status: 'CONFIRMED',
      occurredAt: '2026-01-01T10:00:00.000Z',
    });
  });

  it('espera la confirmación del broker antes de resolver', async () => {
    const client = new FakeKafkaProducerClient();
    const producer = producerWith(client);
    let acknowledge: () => void = () => undefined;

    client.sendImplementation = () =>
      new Promise<void>((resolve) => {
        acknowledge = resolve;
      });

    const publishPromise = producer.publish(orderEvent());
    let resolved = false;
    void publishPromise.then(() => {
      resolved = true;
    });

    await Promise.resolve();
    await Promise.resolve();

    expect(client.sentRecords).toHaveLength(1);
    expect(resolved).toBe(false);

    acknowledge();
    await publishPromise;

    expect(resolved).toBe(true);
  });

  it('traduce un fallo del cliente Kafka', async () => {
    const client = new FakeKafkaProducerClient();
    const producer = producerWith(client);
    const failure = new Error('broker unavailable');

    client.sendImplementation = () => Promise.reject(failure);

    let captured: unknown;

    try {
      await producer.publish(orderEvent());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(KafkaPublishError);
    expect((captured as { cause?: unknown }).cause).toBe(failure);
    expect(client.sentRecords).toHaveLength(1);
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import {
  InvalidOrderEventMessage,
  KafkaOrderEventConsumer,
} from '../infrastructure/kafka/kafka-order-event-consumer';
import type {
  KafkaConsumerClient,
  KafkaMessage,
} from '../application/ports/kafka-consumer-client.port';
import { OrderEventHandler } from '../application/ports/order-event-handler.port';
import type { OrderEvent } from '../domain/order-event';
import type { KafkaConsumerSettings } from '../infrastructure/kafka/kafka-settings';

const TOPIC = 'orders.events';
const GROUP_ID = 'orders-live-ui';

interface RecordedSubscription {
  readonly topic: string;
  readonly groupId: string;
}

class FakeKafkaConsumerClient {
  readonly subscriptions: RecordedSubscription[] = [];
  connectCalls = 0;
  disconnectCalls = 0;
  connected = false;

  async connect(): Promise<void> {
    this.connectCalls += 1;
    this.connected = true;
  }

  async subscribe(subscription: {
    topic: string;
    groupId: string;
  }): Promise<void> {
    this.subscriptions.push({
      topic: subscription.topic,
      groupId: subscription.groupId,
    });
  }

  async disconnect(): Promise<void> {
    this.disconnectCalls += 1;
    this.connected = false;
  }
}

class SpyOrderEventHandler extends OrderEventHandler {
  readonly received: OrderEvent[] = [];
  invocations = 0;
  failure: Error | null = null;

  async handle(event: OrderEvent): Promise<void> {
    this.invocations += 1;
    this.received.push(event);

    if (this.failure) {
      throw this.failure;
    }
  }
}

function consumerSettings(): KafkaConsumerSettings {
  return {
    clientId: 'orders-api',
    brokers: ['localhost:9092'],
    topic: TOPIC,
    groupId: GROUP_ID,
  } as unknown as KafkaConsumerSettings;
}

function kafkaMessage(payload: unknown): KafkaMessage {
  const value =
    typeof payload === 'string'
      ? payload
      : JSON.stringify(payload);

  return {
    topic: TOPIC,
    partition: 0,
    offset: '0',
    key: 'order-1',
    value,
    timestamp: '0',
  } as unknown as KafkaMessage;
}

function validEvent(
  overrides: Partial<OrderEvent> = {},
): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    status: 'CREATED',
    occurredAt: '2025-05-01T10:00:00.000Z',
    ...overrides,
  };
}

function buildConsumer(
  handler: SpyOrderEventHandler = new SpyOrderEventHandler(),
): {
  client: FakeKafkaConsumerClient;
  handler: SpyOrderEventHandler;
  consumer: KafkaOrderEventConsumer;
} {
  const client = new FakeKafkaConsumerClient();
  const consumer = new KafkaOrderEventConsumer(
    client as unknown as KafkaConsumerClient,
    consumerSettings(),
    handler,
  );

  return { client, handler, consumer };
}

describe('KafkaOrderEventConsumer', () => {
  it('se suscribe al topic y grupo configurados', async () => {
    const { client, consumer } = buildConsumer();

    await consumer.start();

    expect(client.connected).toBe(true);
    expect(client.connectCalls).toBe(1);
    expect(client.subscriptions).toHaveLength(1);
    expect(client.subscriptions[0]).toEqual({
      topic: TOPIC,
      groupId: GROUP_ID,
    });
  });

  it('entrega eventos válidos al handler en orden de llegada', async () => {
    const { consumer, handler } = buildConsumer();
    const first = validEvent();
    const second = validEvent({
      eventId: 'evt-2',
      status: 'CONFIRMED',
      occurredAt: '2025-05-01T10:00:05.000Z',
    });

    await consumer.consume(kafkaMessage(first));
    await consumer.consume(kafkaMessage(second));

    expect(handler.received).toHaveLength(2);
    expect(handler.received[0]).toMatchObject(first);
    expect(handler.received[1]).toMatchObject(second);
  });

  it('rechaza un payload malformado sin invocar el handler', async () => {
    const { consumer, handler } = buildConsumer();

    await expect(
      consumer.consume(kafkaMessage('{not-json')),
    ).rejects.toBeInstanceOf(InvalidOrderEventMessage);

    await expect(
      consumer.consume(
        kafkaMessage({
          eventId: 'evt-bad',
          orderId: 'order-1',
          status: 'UNKNOWN',
          occurredAt: '2025-05-01T10:00:00.000Z',
        }),
      ),
    ).rejects.toBeInstanceOf(InvalidOrderEventMessage);

    expect(handler.invocations).toBe(0);
    expect(handler.received).toHaveLength(0);
  });

  it('propaga el fallo del handler sin reintentar el mensaje', async () => {
    const handler = new SpyOrderEventHandler();
    handler.failure = new Error('fallo del handler');
    const { consumer } = buildConsumer(handler);

    await expect(
      consumer.consume(kafkaMessage(validEvent())),
    ).rejects.toThrow('fallo del handler');

    expect(handler.invocations).toBe(1);
    expect(handler.received).toHaveLength(1);
  });
});

// === ARCHIVO: api/src/application/ports/order-publishing.port.ts ===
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

// === ARCHIVO: api/src/interfaces/http/publish-order-event.request.ts ===
import {
  InvalidOrderEventError,
} from '../../domain/order-event.errors';
import * as orderEventErrorExports from '../../domain/order-event.errors';
import type {
  OrderEventInput,
  OrderStatus,
} from '../../domain/order-event';

export const ORDER_EVENT_HTTP_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;

export type PublishOrderEventStatus =
  (typeof ORDER_EVENT_HTTP_STATUSES)[number];

/**
 * Contrato HTTP de entrada. El estado viaja como string porque la validación
 * del borde no debe confiar en el tipado estático de un cuerpo JSON externo.
 */
export interface PublishOrderEventRequest {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: PublishOrderEventStatus;
  readonly occurredAt: string;
}

type ValidationErrorConstructor = new (message: string) => Error;

const OrderEventValidationError: ValidationErrorConstructor =
  (
    orderEventErrorExports as unknown as {
      OrderEventValidationError?: ValidationErrorConstructor;
    }
  ).OrderEventValidationError ?? InvalidOrderEventError;

const ISO_UTC_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

export function isOrderEventValidationError(
  error: unknown,
): error is Error {
  return error instanceof OrderEventValidationError;
}

export function isPublishOrderEventStatus(
  value: unknown,
): value is PublishOrderEventStatus {
  return (
    typeof value === 'string' &&
    (ORDER_EVENT_HTTP_STATUSES as readonly string[]).includes(value)
  );
}

export function isPublishOrderEventRequest(
  value: unknown,
): value is PublishOrderEventRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonBlankString(value.eventId) &&
    isNonBlankString(value.orderId) &&
    isPublishOrderEventStatus(value.status) &&
    isUtcIsoDateTime(value.occurredAt)
  );
}

/**
 * Convierte el cuerpo desconocido en la entrada del caso de uso. No crea un
 * evento de dominio: la normalización final y las reglas de negocio pertenecen
 * al núcleo, pero el borde rechaza temprano payloads que no pueden ser válidos.
 */
export function toOrderEventInput(value: unknown): OrderEventInput {
  if (!isRecord(value)) {
    throw new OrderEventValidationError(
      'El cuerpo de la petición debe ser un objeto JSON.',
    );
  }

  const eventId = requireText(value.eventId, 'eventId');
  const orderId = requireText(value.orderId, 'orderId');
  const status = requireStatus(value.status);
  const occurredAt = requireOccurredAt(value.occurredAt);

  return Object.freeze({
    eventId,
    orderId,
    status,
    occurredAt,
  });
}

export const toPublishOrderEventInput = toOrderEventInput;

export function toPublishOrderEventRequest(
  value: unknown,
): PublishOrderEventRequest {
  const input = toOrderEventInput(value);

  return Object.freeze({
    eventId: input.eventId,
    orderId: input.orderId,
    status: input.status as PublishOrderEventStatus,
    occurredAt: input.occurredAt,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function requireText(value: unknown, field: string): string {
  if (!isNonBlankString(value)) {
    throw new OrderEventValidationError(
      `El campo ${field} es obligatorio y debe ser un texto no vacío.`,
    );
  }

  return value.trim();
}

function requireStatus(value: unknown): OrderStatus {
  if (!isPublishOrderEventStatus(value)) {
    throw new OrderEventValidationError(
      `El campo status debe ser uno de: ${ORDER_EVENT_HTTP_STATUSES.join(', ')}.`,
    );
  }

  return value;
}

function requireOccurredAt(value: unknown): string {
  if (!isUtcIsoDateTime(value)) {
    throw new OrderEventValidationError(
      'El campo occurredAt debe ser una fecha ISO-8601 UTC válida.',
    );
  }

  return value;
}

function isUtcIsoDateTime(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_UTC_PATTERN.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);

  if (!Number.isFinite(timestamp)) {
    return false;
  }

  return (
    new Date(timestamp).toISOString().slice(0, 19) === value.slice(0, 19)
  );
}

// === ARCHIVO: api/src/interfaces/http/order-commands.controller.ts ===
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

// === ARCHIVO: api/src/application/ports/kafka-admin-client.port.ts ===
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

// === ARCHIVO: api/src/application/ports/kafka-producer-client.port.ts ===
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

// === ARCHIVO: api/src/application/ports/kafka-consumer-client.port.ts ===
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

// === ARCHIVO: api/src/infrastructure/kafka/topic-provisioning.models.ts ===
/**
 * Modelos compartidos por el aprovisionamiento del topic de órdenes.
 *
 * El request admite los alias que usan los adaptadores (topic/topicName y
 * numPartitions/partitions) para que la configuración pueda llegar desde
 * variables de entorno o desde una prueba en memoria sin transformaciones
 * adicionales. La normalización produce una única forma canónica antes de
 * contactar a Kafka.
 */

export interface TopicConfigEntry {
  readonly name: string;
  readonly value: string;
}

export type KafkaTopicConfigEntry = TopicConfigEntry;

export interface TopicProvisioningRequest {
  readonly topic?: string;
  readonly topicName?: string;
  readonly name?: string;
  readonly numPartitions?: number;
  readonly partitions?: number;
  readonly replicationFactor?: number;
  readonly replicas?: number;
  readonly configEntries?: readonly TopicConfigEntry[];
  readonly configs?: readonly TopicConfigEntry[];
  readonly waitForLeaders?: boolean;
  readonly timeoutMs?: number;
  readonly validateOnly?: boolean;
  readonly [key: string]: unknown;
}

/**
 * Forma canónica que consume el adaptador de administración. Después de
 * normalizar, el aprovisionador ya no tiene que decidir qué alias recibió.
 */
export interface TopicProvisioningConfig {
  readonly topic: string;
  readonly numPartitions: number;
  readonly replicationFactor: number;
  readonly configEntries: readonly TopicConfigEntry[];
  readonly waitForLeaders: boolean;
  readonly timeoutMs: number;
}

export interface TopicPartitionDescription {
  readonly partitionId?: number;
  readonly leader?: number;
  readonly replicas?: readonly number[];
  readonly isr?: readonly number[];
  readonly [key: string]: unknown;
}

export interface TopicProvisioningDescription {
  readonly topic?: string;
  readonly name?: string;
  readonly numPartitions?: number;
  readonly partitions?: number;
  readonly replicationFactor?: number;
  readonly configEntries?: readonly TopicConfigEntry[];
  readonly exists?: boolean;
  readonly partitionDetails?: readonly TopicPartitionDescription[];
  readonly [key: string]: unknown;
}

/**
 * Descripción de un topic tal como la devuelve el administrador de Kafka.
 * Los adaptadores la construyen a partir de la metadata del broker.
 */
export interface KafkaTopicDescription {
  readonly topic: string;
  readonly numPartitions: number;
  readonly replicationFactor: number;
  readonly configEntries: readonly TopicConfigEntry[];
  readonly partitionDetails?: readonly TopicPartitionDescription[];
  readonly [key: string]: unknown;
}

export type TopicProvisioningAction =
  | 'created'
  | 'verified'
  | 'existing'
  | 'unchanged';

/**
 * Resultado deliberadamente tolerante: los adaptadores pueden devolver la
 * descripción completa o solo el dato esencial (topic y si fue creado).
 */
export interface TopicProvisioningResult {
  readonly topic?: string;
  readonly topicName?: string;
  readonly name?: string;
  readonly created?: boolean;
  readonly alreadyExisted?: boolean;
  readonly existed?: boolean;
  readonly action?: TopicProvisioningAction;
  readonly numPartitions?: number;
  readonly partitions?: number;
  readonly replicationFactor?: number;
  readonly configEntries?: readonly TopicConfigEntry[];
  readonly description?: TopicProvisioningDescription;
  readonly [key: string]: unknown;
}

export type KafkaTopicProvisioningRequest = TopicProvisioningRequest;
export type KafkaTopicProvisioningResult = TopicProvisioningResult;
export type TopicProvisioningOutcome = TopicProvisioningResult;
export type TopicDescription = TopicProvisioningDescription;
export type NormalizedTopicProvisioningRequest = TopicProvisioningConfig;

export const DEFAULT_TOPIC_PARTITIONS = 1;
export const DEFAULT_TOPIC_REPLICATION_FACTOR = 1;
export const DEFAULT_TOPIC_PROVISIONING_TIMEOUT_MS = 10_000;

export function resolveTopicName(
  request: TopicProvisioningRequest | null | undefined,
): string | undefined {
  if (!request) {
    return undefined;
  }

  const candidate = request.topic ?? request.topicName ?? request.name;
  if (typeof candidate !== 'string') {
    return undefined;
  }

  const normalized = candidate.trim();
  return normalized.length > 0 ? normalized : undefined;
}

export function normalizeTopicConfigEntries(
  entries: readonly TopicConfigEntry[] | undefined,
): readonly TopicConfigEntry[] {
  if (!Array.isArray(entries)) {
    return Object.freeze([]);
  }

  const normalized: TopicConfigEntry[] = [];
  for (const entry of entries) {
    if (
      !entry ||
      typeof entry.name !== 'string' ||
      typeof entry.value !== 'string'
    ) {
      continue;
    }

    const name = entry.name.trim();
    if (name.length === 0) {
      continue;
    }

    normalized.push(Object.freeze({ name, value: entry.value }));
  }

  return Object.freeze(normalized);
}

function firstPositiveInteger(...candidates: unknown[]): number {
  for (const candidate of candidates) {
    if (
      typeof candidate === 'number' &&
      Number.isInteger(candidate) &&
      candidate > 0
    ) {
      return candidate;
    }
  }

  return DEFAULT_TOPIC_PARTITIONS;
}

export function normalizeTopicProvisioningRequest(
  request: TopicProvisioningRequest | null | undefined,
  defaults: Partial<TopicProvisioningConfig> = {},
): TopicProvisioningConfig {
  const fallbackTopic =
    typeof defaults.topic === 'string' ? defaults.topic : '';
  const topic = resolveTopicName(request) ?? fallbackTopic;

  return Object.freeze({
    topic,
    numPartitions: firstPositiveInteger(
      request?.numPartitions,
      request?.partitions,
      defaults.numPartitions,
      DEFAULT_TOPIC_PARTITIONS,
    ),
    replicationFactor: firstPositiveInteger(
      request?.replicationFactor,
      request?.replicas,
      defaults.replicationFactor,
      DEFAULT_TOPIC_REPLICATION_FACTOR,
    ),
    configEntries: normalizeTopicConfigEntries(
      request?.configEntries ?? request?.configs ?? defaults.configEntries,
    ),
    waitForLeaders:
      request?.waitForLeaders ?? defaults.waitForLeaders ?? true,
    timeoutMs: firstPositiveInteger(
      request?.timeoutMs,
      defaults.timeoutMs,
      DEFAULT_TOPIC_PROVISIONING_TIMEOUT_MS,
    ),
  });
}

export function createTopicProvisioningResult(
  description: TopicProvisioningDescription,
  created: boolean,
): TopicProvisioningResult {
  const topic = description.topic ?? description.name ?? '';

  return Object.freeze({
    topic,
    topicName: topic,
    name: topic,
    created,
    alreadyExisted: !created,
    existed: true,
    action: created ? 'created' : 'verified',
    numPartitions:
      description.numPartitions ?? description.partitions ?? undefined,
    partitions:
      description.partitions ?? description.numPartitions ?? undefined,
    replicationFactor: description.replicationFactor,
    configEntries: description.configEntries,
    description,
  });
}

// === ARCHIVO: api/src/infrastructure/kafka/topic-provisioning.errors.ts ===
/**
 * Errores del aprovisionamiento del topic.
 *
 * La distinción importa operativamente: una configuración inválida se corrige
 * antes de arrancar, mientras que un administrador no disponible es una falla
 * transitoria de infraestructura que debe conservar la causa original.
 */

export const TOPIC_PROVISIONING_ERROR_CODES = {
  INVALID_CONFIGURATION: 'INVALID_TOPIC_CONFIGURATION',
  ADMIN_UNAVAILABLE: 'KAFKA_ADMIN_UNAVAILABLE',
} as const;

export type TopicProvisioningErrorCode =
  (typeof TOPIC_PROVISIONING_ERROR_CODES)[keyof typeof TOPIC_PROVISIONING_ERROR_CODES];

export interface TopicProvisioningErrorOptions {
  readonly cause?: unknown;
  readonly topic?: string;
  readonly [key: string]: unknown;
}

export interface TopicProvisioningErrorDescription {
  readonly name: string;
  readonly code: TopicProvisioningErrorCode;
  readonly message: string;
  readonly topic?: string;
  readonly cause?: unknown;
  readonly field?: string;
  readonly value?: unknown;
  readonly operation?: string;
}

export class TopicProvisioningError extends Error {
  readonly code: TopicProvisioningErrorCode;
  readonly topic?: string;
  readonly cause?: unknown;

  constructor(
    message: string,
    code: TopicProvisioningErrorCode,
    options: TopicProvisioningErrorOptions = {},
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.code = code;
    this.topic =
      typeof options.topic === 'string' && options.topic.trim().length > 0
        ? options.topic
        : undefined;
    this.cause = options.cause;
  }

  describe(): TopicProvisioningErrorDescription {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      topic: this.topic,
      cause: this.cause,
    };
  }

  toJSON(): TopicProvisioningErrorDescription {
    return this.describe();
  }
}

export interface InvalidTopicConfigurationErrorOptions
  extends TopicProvisioningErrorOptions {
  readonly field?: string;
  readonly value?: unknown;
}

export interface KafkaAdminUnavailableErrorOptions
  extends TopicProvisioningErrorOptions {
  readonly operation?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeInvalidConfigurationOptions(
  input: unknown,
  value: unknown,
): InvalidTopicConfigurationErrorOptions {
  if (typeof input === 'string') {
    return { field: input, value };
  }

  if (isRecord(input)) {
    const options = input as InvalidTopicConfigurationErrorOptions;
    return {
      ...options,
      field: typeof options.field === 'string' ? options.field : undefined,
      value: options.value !== undefined ? options.value : value,
    };
  }

  return value === undefined ? {} : { value };
}

function normalizeAdminUnavailableOptions(
  input: unknown,
  cause: unknown,
): KafkaAdminUnavailableErrorOptions {
  if (typeof input === 'string') {
    return { topic: input, cause };
  }

  if (input instanceof Error) {
    return { cause: input };
  }

  if (isRecord(input)) {
    const options = input as KafkaAdminUnavailableErrorOptions;
    return {
      ...options,
      cause: options.cause !== undefined ? options.cause : cause,
    };
  }

  return { cause: input !== undefined ? input : cause };
}

export class InvalidTopicConfigurationError extends TopicProvisioningError {
  readonly field?: string;
  readonly value?: unknown;

  constructor(
    message: string,
    optionsOrField?:
      | InvalidTopicConfigurationErrorOptions
      | string
      | unknown,
    value?: unknown,
  ) {
    const options = normalizeInvalidConfigurationOptions(
      optionsOrField,
      value,
    );
    super(
      message,
      TOPIC_PROVISIONING_ERROR_CODES.INVALID_CONFIGURATION,
      options,
    );
    this.field = options.field;
    this.value = options.value;
  }

  override describe(): TopicProvisioningErrorDescription {
    return {
      ...super.describe(),
      field: this.field,
      value: this.value,
    };
  }
}

export class KafkaAdminUnavailableError extends TopicProvisioningError {
  readonly operation?: string;

  constructor(
    message: string,
    optionsOrCause?: KafkaAdminUnavailableErrorOptions | string | unknown,
    cause?: unknown,
  ) {
    const options = normalizeAdminUnavailableOptions(
      optionsOrCause,
      cause,
    );
    super(
      message,
      TOPIC_PROVISIONING_ERROR_CODES.ADMIN_UNAVAILABLE,
      options,
    );
    this.operation = options.operation;
  }

  override describe(): TopicProvisioningErrorDescription {
    return {
      ...super.describe(),
      operation: this.operation,
    };
  }
}

export function isTopicProvisioningError(
  error: unknown,
): error is TopicProvisioningError {
  return error instanceof TopicProvisioningError;
}

export function isInvalidTopicConfigurationError(
  error: unknown,
): error is InvalidTopicConfigurationError {
  return error instanceof InvalidTopicConfigurationError;
}

export function isKafkaAdminUnavailableError(
  error: unknown,
): error is KafkaAdminUnavailableError {
  return error instanceof KafkaAdminUnavailableError;
}

export {
  InvalidTopicConfigurationError as InvalidKafkaTopicConfigurationError,
  InvalidTopicConfigurationError as TopicConfigurationError,
  InvalidTopicConfigurationError as TopicProvisioningConfigurationError,
  KafkaAdminUnavailableError as KafkaAdminConnectionError,
};

// === ARCHIVO: api/src/infrastructure/kafka/kafka-settings.ts ===
import {
  DEFAULT_TOPIC_PARTITIONS,
  DEFAULT_TOPIC_PROVISIONING_TIMEOUT_MS,
  DEFAULT_TOPIC_REPLICATION_FACTOR,
} from './topic-provisioning.models';
import type {
  TopicConfigEntry,
  TopicProvisioningRequest,
} from './topic-provisioning.models';
import { InvalidTopicConfigurationError } from './topic-provisioning.errors';

/**
 * Configuración tipada del borde Kafka. Los valores por defecto permiten
 * levantar el reto contra el broker local sin definir ninguna variable.
 */

export const KAFKA_ENVIRONMENT_KEYS = {
  brokers: 'KAFKA_BROKERS',
  topic: 'KAFKA_TOPIC',
  groupId: 'KAFKA_GROUP_ID',
  clientId: 'KAFKA_CLIENT_ID',
  port: 'PORT',
} as const;

export const DEFAULT_KAFKA_BROKERS: readonly string[] = Object.freeze([
  'localhost:9092',
]);
export const DEFAULT_KAFKA_TOPIC = 'orders.events';
export const DEFAULT_KAFKA_GROUP_ID = 'orders-live-ui';
export const DEFAULT_KAFKA_CLIENT_ID = 'orders-live-ui-api';
export const DEFAULT_HTTP_PORT = 3000;
export const DEFAULT_KAFKA_TOPIC_PARTITIONS = DEFAULT_TOPIC_PARTITIONS;
export const DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR =
  DEFAULT_TOPIC_REPLICATION_FACTOR;

export type KafkaSaslMechanism =
  | 'plain'
  | 'scram-sha-256'
  | 'scram-sha-512';

export interface KafkaRetrySettings {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly initialRetryTimeMs: number;
  readonly maxRetryTime: number;
  readonly maxRetryTimeMs: number;
  readonly factor: number;
  readonly multiplier: number;
}

export interface KafkaSaslSettings {
  readonly mechanism: KafkaSaslMechanism;
  readonly username: string;
  readonly password: string;
}

export interface KafkaClientSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly connectionTimeout: number;
  readonly connectionTimeoutMs: number;
  readonly authenticationTimeout: number;
  readonly authenticationTimeoutMs: number;
  readonly requestTimeout: number;
  readonly requestTimeoutMs: number;
  readonly retry: KafkaRetrySettings;
  readonly ssl: boolean;
  readonly sasl?: KafkaSaslSettings;
}

export interface KafkaTopicSettings {
  readonly name: string;
  readonly topic: string;
  readonly numPartitions: number;
  readonly partitions: number;
  readonly replicationFactor: number;
  readonly configEntries: readonly TopicConfigEntry[];
  readonly waitForLeaders: boolean;
}

export interface KafkaProducerSettings {
  readonly clientId: string;
  readonly topic: string;
  readonly topicName: string;
  readonly acks: number;
  readonly acksMode: string;
  readonly timeout: number;
  readonly timeoutMs: number;
  readonly idempotent: boolean;
  readonly maxInFlightRequests: number;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaConsumerSettings {
  readonly clientId: string;
  readonly topic: string;
  readonly topicName: string;
  readonly groupId: string;
  readonly group: string;
  readonly fromBeginning: boolean;
  readonly sessionTimeout: number;
  readonly sessionTimeoutMs: number;
  readonly heartbeatInterval: number;
  readonly heartbeatIntervalMs: number;
  readonly maxWaitTimeInMs: number;
  readonly autoCommit: boolean;
  readonly autoCommitIntervalMs: number;
  readonly partitionsConsumedConcurrently: number;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
  readonly topicName: string;
  readonly groupId: string;
  readonly port: number;
  readonly httpPort: number;
  readonly client: KafkaClientSettings;
  readonly admin: KafkaClientSettings;
  readonly kafka: KafkaClientSettings;
  readonly retry: KafkaRetrySettings;
  readonly topicSettings: KafkaTopicSettings;
  readonly topicConfig: KafkaTopicSettings;
  readonly topicDefinition: KafkaTopicSettings;
  readonly provisioning: TopicProvisioningRequest;
  readonly topicProvisioning: TopicProvisioningRequest;
  readonly producer: KafkaProducerSettings;
  readonly consumer: KafkaConsumerSettings;
}

export type KafkaEnvironment =
  | NodeJS.ProcessEnv
  | Record<string, string | undefined>;

export class KafkaSettingsError extends Error {
  readonly variable?: string;
  readonly cause?: unknown;

  constructor(
    message: string,
    variable?: string,
    options?: { readonly cause?: unknown },
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = 'KafkaSettingsError';
    this.variable = variable;
    this.cause = options?.cause;
  }
}

export const KAFKA_SETTINGS_DEFAULTS = Object.freeze({
  brokers: DEFAULT_KAFKA_BROKERS,
  topic: DEFAULT_KAFKA_TOPIC,
  groupId: DEFAULT_KAFKA_GROUP_ID,
  clientId: DEFAULT_KAFKA_CLIENT_ID,
  port: DEFAULT_HTTP_PORT,
  numPartitions: DEFAULT_KAFKA_TOPIC_PARTITIONS,
  replicationFactor: DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR,
  fromBeginning: false,
});

function firstDefined(
  ...values: readonly (string | undefined)[]
): string | undefined {
  for (const value of values) {
    if (value !== undefined && value.trim().length > 0) {
      return value;
    }
  }

  return undefined;
}

function readOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function readTextWithDefault(
  value: string | undefined,
  fallback: string,
): string {
  return readOptionalText(value) ?? fallback;
}

function readTopic(value: string | undefined): string {
  if (value === undefined) {
    return DEFAULT_KAFKA_TOPIC;
  }

  const topic = value.trim();
  if (topic.length === 0) {
    throw new InvalidTopicConfigurationError(
      'KAFKA_TOPIC no puede estar vacío.',
      { field: 'topic', value },
    );
  }

  if (topic.length > 249 || !/^[a-zA-Z0-9._-]+$/.test(topic)) {
    throw new InvalidTopicConfigurationError(
      `KAFKA_TOPIC contiene un nombre inválido: ${topic}`,
      { field: 'topic', value, topic },
    );
  }

  return topic;
}

function parseBrokers(
  value: string | undefined,
): readonly string[] {
  const raw = readOptionalText(value) ?? DEFAULT_KAFKA_BROKERS.join(',');
  const brokers = raw
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  if (brokers.length === 0) {
    throw new KafkaSettingsError(
      'KAFKA_BROKERS debe contener al menos un broker.',
      KAFKA_ENVIRONMENT_KEYS.brokers,
    );
  }

  return Object.freeze(brokers);
}

function parsePositiveInteger(
  value: string | undefined,
  fallback: number,
  variable: string,
): number {
  const raw = readOptionalText(value);
  if (raw === undefined) {
    return fallback;
  }

  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new KafkaSettingsError(
      `${variable} debe ser un entero mayor que cero.`,
      variable,
    );
  }

  return parsed;
}

function parseNonNegativeInteger(
  value: string | undefined,
  fallback: number,
  variable: string,
): number {
  const raw = readOptionalText(value);
  if (raw === undefined) {
    return fallback;
  }

  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new KafkaSettingsError(
      `${variable} debe ser un entero mayor o igual que cero.`,
      variable,
    );
  }

  return parsed;
}

function parsePort(value: string | undefined): number {
  const raw = readOptionalText(value);
  if (raw === undefined) {
    return DEFAULT_HTTP_PORT;
  }

  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new KafkaSettingsError(
      'PORT debe ser un puerto TCP válido entre 1 y 65535.',
      KAFKA_ENVIRONMENT_KEYS.port,
    );
  }

  return port;
}

function parseBoolean(
  value: string | undefined,
  fallback: boolean,
  variable: string,
): boolean {
  const raw = readOptionalText(value)?.toLowerCase();
  if (raw === undefined) {
    return fallback;
  }

  if (['true', '1', 'yes', 'on'].includes(raw)) {
    return true;
  }

  if (['false', '0', 'no', 'off'].includes(raw)) {
    return false;
  }

  throw new KafkaSettingsError(
    `${variable} debe ser true o false.`,
    variable,
  );
}

function parseAcks(value: string | undefined): number {
  const raw = readOptionalText(value)?.toLowerCase();
  if (raw === undefined || raw === 'all') {
    return -1;
  }

  const parsed = Number(raw);
  if (![-1, 0, 1].includes(parsed)) {
    throw new KafkaSettingsError(
      'KAFKA_PRODUCER_ACKS debe ser all, -1, 0 o 1.',
      'KAFKA_PRODUCER_ACKS',
    );
  }

  return parsed;
}

function parseSaslMechanism(
  value: string | undefined,
): KafkaSaslMechanism | undefined {
  const mechanism = readOptionalText(value)?.toLowerCase();
  if (mechanism === undefined) {
    return undefined;
  }

  if (
    mechanism === 'plain' ||
    mechanism === 'scram-sha-256' ||
    mechanism === 'scram-sha-512'
  ) {
    return mechanism;
  }

  throw new KafkaSettingsError(
    `KAFKA_SASL_MECHANISM no soportado: ${mechanism}`,
    'KAFKA_SASL_MECHANISM',
  );
}

function parseConfigEntries(
  value: string | undefined,
): readonly TopicConfigEntry[] {
  const raw = readOptionalText(value);
  if (raw === undefined) {
    return Object.freeze([]);
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      return Object.freeze(
        parsed.map((entry: unknown, index: number) => {
          if (typeof entry !== 'object' || entry === null) {
            throw new KafkaSettingsError(
              `KAFKA_TOPIC_CONFIG_ENTRIES[${index}] no es válido.`,
              'KAFKA_TOPIC_CONFIG_ENTRIES',
            );
          }

          const record = entry as Record<string, unknown>;
          if (
            typeof record.name !== 'string' ||
            typeof record.value !== 'string'
          ) {
            throw new KafkaSettingsError(
              `KAFKA_TOPIC_CONFIG_ENTRIES[${index}] requiere name y value.`,
              'KAFKA_TOPIC_CONFIG_ENTRIES',
            );
          }

          return Object.freeze({
            name: record.name,
            value: record.value,
          });
        }),
      );
    }

    if (typeof parsed === 'object' && parsed !== null) {
      return Object.freeze(
        Object.entries(parsed as Record<string, unknown>).map(
          ([name, entryValue]) => {
            if (typeof entryValue !== 'string') {
              throw new KafkaSettingsError(
                `La configuración ${name} debe ser texto.`,
                'KAFKA_TOPIC_CONFIG_ENTRIES',
              );
            }

            return Object.freeze({ name, value: entryValue });
          },
        ),
      );
    }
  } catch (error) {
    if (error instanceof KafkaSettingsError) {
      throw error;
    }
  }

  const entries = raw.split(',').map((pair) => {
    const separator = pair.indexOf('=');
    if (separator <= 0) {
      throw new KafkaSettingsError(
        'KAFKA_TOPIC_CONFIG_ENTRIES debe ser JSON o pares clave=valor.',
        'KAFKA_TOPIC_CONFIG_ENTRIES',
      );
    }

    const name = pair.slice(0, separator).trim();
    const entryValue = pair.slice(separator + 1).trim();
    if (name.length === 0) {
      throw new KafkaSettingsError(
        'KAFKA_TOPIC_CONFIG_ENTRIES contiene una clave vacía.',
        'KAFKA_TOPIC_CONFIG_ENTRIES',
      );
    }

    return Object.freeze({ name, value: entryValue });
  });

  return Object.freeze(entries);
}

export function loadKafkaSettings(
  env: KafkaEnvironment = process.env,
): KafkaSettings {
  const brokers = parseBrokers(env.KAFKA_BROKERS);
  const topic = readTopic(env.KAFKA_TOPIC);
  const groupId = readTextWithDefault(
    env.KAFKA_GROUP_ID,
    DEFAULT_KAFKA_GROUP_ID,
  );
  const clientId = readTextWithDefault(
    env.KAFKA_CLIENT_ID,
    DEFAULT_KAFKA_CLIENT_ID,
  );
  const port = parsePort(env.PORT);

  const numPartitions = parsePositiveInteger(
    firstDefined(
      env.KAFKA_TOPIC_PARTITIONS,
      env.KAFKA_NUM_PARTITIONS,
      env.KAFKA_PARTITIONS,
    ),
    DEFAULT_KAFKA_TOPIC_PARTITIONS,
    'KAFKA_TOPIC_PARTITIONS',
  );
  const replicationFactor = parsePositiveInteger(
    firstDefined(
      env.KAFKA_TOPIC_REPLICATION_FACTOR,
      env.KAFKA_REPLICATION_FACTOR,
    ),
    DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR,
    'KAFKA_TOPIC_REPLICATION_FACTOR',
  );
  const configEntries = parseConfigEntries(
    env.KAFKA_TOPIC_CONFIG_ENTRIES,
  );

  const retries = parseNonNegativeInteger(
    env.KAFKA_RETRIES,
    5,
    'KAFKA_RETRIES',
  );
  const initialRetryTimeMs = parsePositiveInteger(
    env.KAFKA_RETRY_INITIAL_MS,
    300,
    'KAFKA_RETRY_INITIAL_MS',
  );
  const maxRetryTimeMs = parsePositiveInteger(
    env.KAFKA_RETRY_MAX_MS,
    30_000,
    'KAFKA_RETRY_MAX_MS',
  );
  const retry: KafkaRetrySettings = Object.freeze({
    retries,
    initialRetryTime: initialRetryTimeMs,
    initialRetryTimeMs,
    maxRetryTime: maxRetryTimeMs,
    maxRetryTimeMs,
    factor: 0.2,
    multiplier: 2,
  });

  const connectionTimeoutMs = parsePositiveInteger(
    env.KAFKA_CONNECTION_TIMEOUT_MS,
    1_000,
    'KAFKA_CONNECTION_TIMEOUT_MS',
  );
  const authenticationTimeoutMs = parsePositiveInteger(
    env.KAFKA_AUTHENTICATION_TIMEOUT_MS,
    1_000,
    'KAFKA_AUTHENTICATION_TIMEOUT_MS',
  );
  const requestTimeoutMs = parsePositiveInteger(
    env.KAFKA_REQUEST_TIMEOUT_MS,
    30_000,
    'KAFKA_REQUEST_TIMEOUT_MS',
  );

  const saslUsername = readOptionalText(env.KAFKA_SASL_USERNAME);
  const saslPassword = readOptionalText(env.KAFKA_SASL_PASSWORD);
  const saslMechanism = parseSaslMechanism(env.KAFKA_SASL_MECHANISM);
  if ((saslUsername === undefined) !== (saslPassword === undefined)) {
    throw new KafkaSettingsError(
      'KAFKA_SASL_USERNAME y KAFKA_SASL_PASSWORD deben definirse juntas.',
      'KAFKA_SASL_USERNAME',
    );
  }

  const sasl: KafkaSaslSettings | undefined =
    saslUsername !== undefined && saslPassword !== undefined
      ? Object.freeze({
          mechanism: saslMechanism ?? 'plain',
          username: saslUsername,
          password: saslPassword,
        })
      : undefined;

  const client: KafkaClientSettings = Object.freeze({
    clientId,
    brokers,
    connectionTimeout: connectionTimeoutMs,
    connectionTimeoutMs,
    authenticationTimeout: authenticationTimeoutMs,
    authenticationTimeoutMs,
    requestTimeout: requestTimeoutMs,
    requestTimeoutMs,
    retry,
    ssl: parseBoolean(env.KAFKA_SSL, false, 'KAFKA_SSL'),
    sasl,
  });

  const topicSettings: KafkaTopicSettings = Object.freeze({
    name: topic,
    topic,
    numPartitions,
    partitions: numPartitions,
    replicationFactor,
    configEntries,
    waitForLeaders: true,
  });

  const topicProvisioning: TopicProvisioningRequest = Object.freeze({
    topic,
    topicName: topic,
    name: topic,
    numPartitions,
    partitions: numPartitions,
    replicationFactor,
    replicas: replicationFactor,
    configEntries,
    configs: configEntries,
    waitForLeaders: true,
    timeoutMs: DEFAULT_TOPIC_PROVISIONING_TIMEOUT_MS,
  });

  const acks = parseAcks(
    firstDefined(env.KAFKA_PRODUCER_ACKS, env.KAFKA_ACKS),
  );
  const idempotent = parseBoolean(
    env.KAFKA_PRODUCER_IDEMPOTENT,
    acks === -1,
    'KAFKA_PRODUCER_IDEMPOTENT',
  );
  if (idempotent && acks !== -1) {
    throw new KafkaSettingsError(
      'KAFKA_PRODUCER_IDEMPOTENT requiere KAFKA_PRODUCER_ACKS=all.',
      'KAFKA_PRODUCER_IDEMPOTENT',
    );
  }

  const producerTimeoutMs = parsePositiveInteger(
    env.KAFKA_PRODUCER_TIMEOUT_MS,
    requestTimeoutMs,
    'KAFKA_PRODUCER_TIMEOUT_MS',
  );

  const producer: KafkaProducerSettings = Object.freeze({
    clientId,
    topic,
    topicName: topic,
    acks,
    acksMode: acks === -1 ? 'all' : String(acks),
    timeout: producerTimeoutMs,
    timeoutMs: producerTimeoutMs,
    idempotent,
    maxInFlightRequests: parsePositiveInteger(
      env.KAFKA_PRODUCER_MAX_IN_FLIGHT,
      5,
      'KAFKA_PRODUCER_MAX_IN_FLIGHT',
    ),
    retry,
  });

  const sessionTimeoutMs = parsePositiveInteger(
    env.KAFKA_SESSION_TIMEOUT_MS,
    30_000,
    'KAFKA_SESSION_TIMEOUT_MS',
  );
  const heartbeatIntervalMs = parsePositiveInteger(
    env.KAFKA_HEARTBEAT_INTERVAL_MS,
    3_000,
    'KAFKA_HEARTBEAT_INTERVAL_MS',
  );

  const consumer: KafkaConsumerSettings = Object.freeze({
    clientId,
    topic,
    topicName: topic,
    groupId,
    group: groupId,
    fromBeginning: parseBoolean(
      env.KAFKA_FROM_BEGINNING,
      false,
      'KAFKA_FROM_BEGINNING',
    ),
    sessionTimeout: sessionTimeoutMs,
    sessionTimeoutMs,
    heartbeatInterval: heartbeatIntervalMs,
    heartbeatIntervalMs,
    maxWaitTimeInMs: parsePositiveInteger(
      env.KAFKA_MAX_WAIT_TIME_MS,
      5_000,
      'KAFKA_MAX_WAIT_TIME_MS',
    ),
    autoCommit: parseBoolean(
      env.KAFKA_AUTO_COMMIT,
      true,
      'KAFKA_AUTO_COMMIT',
    ),
    autoCommitIntervalMs: parsePositiveInteger(
      env.KAFKA_AUTO_COMMIT_INTERVAL_MS,
      5_000,
      'KAFKA_AUTO_COMMIT_INTERVAL_MS',
    ),
    partitionsConsumedConcurrently: parsePositiveInteger(
      env.KAFKA_PARTITIONS_CONSUMED_CONCURRENTLY,
      1,
      'KAFKA_PARTITIONS_CONSUMED_CONCURRENTLY',
    ),
    retry,
  });

  return Object.freeze({
    clientId,
    brokers,
    topic,
    topicName: topic,
    groupId,
    port,
    httpPort: port,
    client,
    admin: client,
    kafka: client,
    retry,
    topicSettings,
    topicConfig: topicSettings,
    topicDefinition: topicSettings,
    provisioning: topicProvisioning,
    topicProvisioning,
    producer,
    consumer,
  });
}

export const readKafkaSettings = loadKafkaSettings;
export const loadKafkaConfig = loadKafkaSettings;
export const kafkaSettingsFromEnv = loadKafkaSettings;
export const kafkaSettingsFromEnvironment = loadKafkaSettings;

export type OrderKafkaSettings = KafkaSettings;
export type KafkaEnvironmentSettings = KafkaSettings;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-producer.errors.ts ===
export interface KafkaPublishErrorOptions {
  readonly cause?: unknown;
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly key?: string;
}

export interface KafkaPublishErrorContext {
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly key?: string;
}

export type KafkaPublishFailureContext = KafkaPublishErrorContext;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function looksLikeOptions(value: unknown): value is KafkaPublishErrorOptions {
  if (!isRecord(value)) {
    return false;
  }

  return (
    'cause' in value ||
    'topic' in value ||
    'eventId' in value ||
    'orderId' in value ||
    'key' in value
  );
}

/**
 * Acepta las dos formas de construcción usadas por los adaptadores:
 * new KafkaPublishError(message, { cause, ...contexto }) o
 * new KafkaPublishError(message, causaOriginal, { ...contexto }).
 */
export function normalizeKafkaPublishErrorOptions(
  optionsOrCause?: unknown,
  contextOrTopic?: unknown,
): KafkaPublishErrorOptions {
  const context: KafkaPublishErrorContext =
    typeof contextOrTopic === 'string'
      ? { topic: contextOrTopic }
      : isRecord(contextOrTopic)
        ? (contextOrTopic as KafkaPublishErrorContext)
        : {};

  if (looksLikeOptions(optionsOrCause)) {
    return {
      cause: optionsOrCause.cause,
      topic: readText(optionsOrCause.topic) ?? readText(context.topic),
      eventId: readText(optionsOrCause.eventId) ?? readText(context.eventId),
      orderId: readText(optionsOrCause.orderId) ?? readText(context.orderId),
      key: readText(optionsOrCause.key) ?? readText(context.key),
    };
  }

  return {
    cause: optionsOrCause,
    topic: readText(context.topic),
    eventId: readText(context.eventId),
    orderId: readText(context.orderId),
    key: readText(context.key),
  };
}

/**
 * Error de infraestructura para la publicación. La causa original del cliente
 * Kafka se conserva para que la capa de aplicación pueda inspeccionarla sin
 * perder la traza del broker.
 */
export class KafkaPublishError extends Error {
  override readonly name: string = 'KafkaPublishError';
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly key?: string;

  constructor(
    message: string,
    optionsOrCause?: unknown,
    contextOrTopic?: unknown,
  ) {
    const context = normalizeKafkaPublishErrorOptions(
      optionsOrCause,
      contextOrTopic,
    );

    super(message, { cause: context.cause });

    this.topic = context.topic;
    this.eventId = context.eventId;
    this.orderId = context.orderId;
    this.key = context.key;

    Object.setPrototypeOf(this, new.target.prototype);

    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, new.target);
    }
  }

  get hasBrokerCause(): boolean {
    return this.cause !== undefined && this.cause !== null;
  }

  describe(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      topic: this.topic,
      eventId: this.eventId,
      orderId: this.orderId,
      key: this.key,
    };
  }

  toJSON(): Record<string, unknown> {
    return this.describe();
  }
}

export function isKafkaPublishError(
  error: unknown,
): error is KafkaPublishError {
  return error instanceof KafkaPublishError;
}

export function toKafkaPublishError(
  error: unknown,
  context: KafkaPublishErrorContext = {},
): KafkaPublishError {
  if (error instanceof KafkaPublishError) {
    const hasContext =
      context.topic !== undefined ||
      context.eventId !== undefined ||
      context.orderId !== undefined ||
      context.key !== undefined;

    if (!hasContext) {
      return error;
    }

    return new KafkaPublishError(error.message, {
      cause: error.cause ?? error,
      topic: context.topic ?? error.topic,
      eventId: context.eventId ?? error.eventId,
      orderId: context.orderId ?? error.orderId,
      key: context.key ?? error.key,
    });
  }

  const reason =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'fallo desconocido del cliente Kafka';

  const message = context.topic
    ? `No fue posible publicar el evento en el topic "${context.topic}": ${reason}`
    : `No fue posible publicar el evento en Kafka: ${reason}`;

  return new KafkaPublishError(message, {
    cause: error,
    topic: readText(context.topic),
    eventId: readText(context.eventId),
    orderId: readText(context.orderId),
    key: readText(context.key),
  });
}

export {
  KafkaPublishError as KafkaProducerError,
  KafkaPublishError as OrderEventPublishError,
};

export default KafkaPublishError;

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-admin.client.ts ===
import { Injectable } from '@nestjs/common';
import { Admin, Kafka, KafkaConfig, logLevel } from 'kafkajs';

import { KafkaAdminClient } from '../../application/ports/kafka-admin-client.port';
import type { KafkaAdminCommandResult } from '../../application/ports/kafka-admin-client.port';
import type { KafkaClientSettings } from './kafka-settings';
import { KafkaAdminUnavailableError } from './topic-provisioning.errors';
import type {
  TopicDescription,
  TopicProvisioningRequest,
} from './topic-provisioning.models';

const DEFAULT_ADMIN_CLIENT_ID = 'orders-events-admin';
const DEFAULT_CONNECTION_TIMEOUT_MS = 3_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 5_000;
const DEFAULT_TOPIC_PARTITIONS = 1;
const DEFAULT_REPLICATION_FACTOR = 1;
const DEFAULT_TOPIC_OPERATION_TIMEOUT_MS = 10_000;

interface KafkaAdminSettingsShape {
  readonly clientId?: string;
  readonly brokers?: readonly string[] | string;
  readonly bootstrapServers?: readonly string[] | string;
  readonly connectionTimeoutMs?: number;
  readonly requestTimeoutMs?: number;
  readonly connectionTimeout?: number;
  readonly requestTimeout?: number;
  readonly ssl?: KafkaConfig['ssl'];
  readonly sasl?: KafkaConfig['sasl'];
  readonly logLevel?: KafkaConfig['logLevel'];
}

interface KafkaConfigEntry {
  readonly name: string;
  readonly value: string;
}

interface NormalizedTopicRequest {
  readonly topic: string;
  readonly numPartitions: number;
  readonly replicationFactor: number;
  readonly configEntries: KafkaConfigEntry[];
  readonly waitForLeaders: boolean;
  readonly timeoutMs: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readFirstText(
  source: Record<string, unknown>,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const text = readText(source[key]);

    if (text !== undefined) {
      return text;
    }
  }

  return undefined;
}

function readPositiveInteger(value: unknown): number | undefined {
  const numeric =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim().length > 0
        ? Number(value)
        : Number.NaN;

  return Number.isFinite(numeric) && numeric > 0
    ? Math.floor(numeric)
    : undefined;
}

function readFirstPositiveInteger(
  ...values: readonly unknown[]
): number | undefined {
  for (const value of values) {
    const numeric = readPositiveInteger(value);

    if (numeric !== undefined) {
      return numeric;
    }
  }

  return undefined;
}

function normalizeBrokers(value: unknown): string[] {
  const candidates = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];

  const brokers = candidates
    .map((candidate) => readText(candidate))
    .filter((candidate): candidate is string => candidate !== undefined);

  return [...new Set(brokers)];
}

function requireTopicName(topic: unknown): string {
  const name = readText(topic);

  if (name === undefined) {
    throw new Error('El nombre del topic debe ser un texto no vacío.');
  }

  return name;
}

function createAdminUnavailableError(
  message: string,
  cause: unknown,
): Error {
  const ErrorType = KafkaAdminUnavailableError as unknown as new (
    errorMessage: string,
    options?: { cause?: unknown },
  ) => Error;

  return new ErrorType(message, { cause });
}

function isUnknownTopicError(error: unknown): boolean {
  if (!isRecord(error)) {
    return false;
  }

  const message =
    typeof error.message === 'string' ? error.message : '';

  return (
    error.code === 3 ||
    error.type === 'UNKNOWN_TOPIC_OR_PARTITION' ||
    /unknown topic/i.test(message)
  );
}

function isTopicAlreadyExistsError(error: unknown): boolean {
  if (!isRecord(error)) {
    return false;
  }

  const message =
    typeof error.message === 'string' ? error.message : '';

  return (
    error.code === 36 ||
    error.type === 'TOPIC_ALREADY_EXISTS' ||
    /already exists/i.test(message)
  );
}

function readConfigEntries(value: unknown): KafkaConfigEntry[] {
  if (Array.isArray(value)) {
    const entries: KafkaConfigEntry[] = [];

    for (const candidate of value) {
      if (typeof candidate === 'string') {
        const separator = candidate.indexOf('=');

        if (separator > 0) {
          entries.push({
            name: candidate.slice(0, separator).trim(),
            value: candidate.slice(separator + 1).trim(),
          });
        }

        continue;
      }

      if (!isRecord(candidate)) {
        continue;
      }

      const name = readFirstText(candidate, ['name', 'key', 'configName']);
      const entryValue =
        readText(candidate.value) ??
        readText(candidate.configValue) ??
        readText(candidate.config);

      if (name !== undefined && entryValue !== undefined) {
        entries.push({ name, value: entryValue });
      }
    }

    return entries;
  }

  if (isRecord(value)) {
    return Object.entries(value)
      .filter(([, entryValue]) => entryValue !== undefined)
      .map(([name, entryValue]) => ({
        name,
        value: String(entryValue),
      }));
  }

  return [];
}

function inferReplicationFactor(partitions: readonly unknown[]): number {
  for (const partition of partitions) {
    if (isRecord(partition) && Array.isArray(partition.replicas)) {
      return Math.max(partition.replicas.length, 1);
    }
  }

  return DEFAULT_REPLICATION_FACTOR;
}

function toTopicDescription(metadata: unknown): TopicDescription | null {
  if (!isRecord(metadata)) {
    return null;
  }

  const name = readFirstText(metadata, ['name', 'topic', 'topicName']);

  if (name === undefined) {
    return null;
  }

  const partitions = Array.isArray(metadata.partitions)
    ? metadata.partitions
    : [];
  const partitionCount =
    readFirstPositiveInteger(
      metadata.partitionCount,
      metadata.numPartitions,
    ) ?? partitions.length;
  const replicationFactor =
    readPositiveInteger(metadata.replicationFactor) ??
    inferReplicationFactor(partitions);

  const description = {
    topic: name,
    topicName: name,
    name,
    partitions: partitionCount,
    partitionCount,
    numPartitions: partitionCount,
    replicationFactor,
    isInternal: metadata.isInternal === true,
    configEntries: readConfigEntries(
      metadata.configEntries ?? metadata.configs ?? metadata.config,
    ),
    raw: metadata,
  };

  return description as unknown as TopicDescription;
}

function normalizeTopicRequest(request: unknown): NormalizedTopicRequest {
  if (typeof request === 'string') {
    return {
      topic: requireTopicName(request),
      numPartitions: DEFAULT_TOPIC_PARTITIONS,
      replicationFactor: DEFAULT_REPLICATION_FACTOR,
      configEntries: [],
      waitForLeaders: true,
      timeoutMs: DEFAULT_TOPIC_OPERATION_TIMEOUT_MS,
    };
  }

  if (!isRecord(request)) {
    throw new Error(
      'La solicitud de aprovisionamiento del topic no es válida.',
    );
  }

  const topic = readFirstText(request, ['topic', 'topicName', 'name']);

  if (topic === undefined) {
    throw new Error(
      'La solicitud de aprovisionamiento no define el nombre del topic.',
    );
  }

  const timeoutMs =
    readFirstPositiveInteger(
      request.timeoutMs,
      request.timeout,
      request.operationTimeoutMs,
    ) ?? DEFAULT_TOPIC_OPERATION_TIMEOUT_MS;

  return {
    topic: requireTopicName(topic),
    numPartitions:
      readFirstPositiveInteger(
        request.numPartitions,
        request.partitions,
        request.partitionCount,
      ) ?? DEFAULT_TOPIC_PARTITIONS,
    replicationFactor:
      readFirstPositiveInteger(
        request.replicationFactor,
        request.replicas,
        request.replication,
      ) ?? DEFAULT_REPLICATION_FACTOR,
    configEntries: readConfigEntries(
      request.configEntries ?? request.configs,
    ),
    waitForLeaders: request.waitForLeaders !== false,
    timeoutMs,
  };
}

function extractTopicRequests(command: unknown): unknown[] {
  if (Array.isArray(command)) {
    return command;
  }

  if (isRecord(command) && Array.isArray(command.topics)) {
    return command.topics;
  }

  return command === undefined ? [] : [command];
}

/**
 * Adaptador KafkaJS del puerto de administración. Abre una única conexión de
 * forma perezosa, la comparte entre operaciones concurrentes y traduce los
 * fallos del broker a errores de disponibilidad del dominio.
 */
@Injectable()
export class KafkajsAdminClient extends KafkaAdminClient {
  private admin?: Admin;
  private connection?: Promise<Admin>;
  private connected = false;

  constructor(private readonly settings?: KafkaClientSettings | KafkaAdminSettingsShape) {
    super();
  }

  async topicExists(topic: string): Promise<boolean> {
    const name = requireTopicName(topic);

    return this.withAdmin('consultar la existencia del topic', async (admin) => {
      const existing = await admin.listTopics();
      return existing.includes(name);
    });
  }

  async createTopic(
    request: TopicProvisioningRequest,
  ): Promise<KafkaAdminCommandResult> {
    const normalized = normalizeTopicRequest(request);

    return this.withAdmin('crear el topic', async (admin) => {
      try {
        const created = await admin.createTopics({
          waitForLeaders: normalized.waitForLeaders,
          timeout: normalized.timeoutMs,
          topics: [
            {
              topic: normalized.topic,
              numPartitions: normalized.numPartitions,
              replicationFactor: normalized.replicationFactor,
              configEntries: normalized.configEntries,
            },
          ],
        });

        return { topic: normalized.topic, created };
      } catch (error) {
        if (isTopicAlreadyExistsError(error)) {
          return { topic: normalized.topic, created: false };
        }

        throw error;
      }
    });
  }

  async describeTopic(topic: string): Promise<TopicDescription | null> {
    const name = requireTopicName(topic);

    return this.withAdmin('describir el topic', async (admin) => {
      try {
        const [metadata] = (await admin.fetchTopicMetadata({ topics: [name] }))
          .topics;

        return toTopicDescription(metadata);
      } catch (error) {
        if (isUnknownTopicError(error)) {
          return null;
        }

        throw error;
      }
    });
  }

  async listTopics(): Promise<readonly string[]> {
    return this.withAdmin('listar los topics', (admin) => admin.listTopics());
  }

  async disconnect(): Promise<void> {
    const admin = this.admin;
    const pending = this.connection;

    this.admin = undefined;
    this.connection = undefined;
    this.connected = false;

    if (admin) {
      await this.safeDisconnect(admin);
      return;
    }

    if (pending) {
      try {
        await this.safeDisconnect(await pending);
      } catch {
        // La conexión nunca llegó a abrirse; no hay recursos que liberar.
      }
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
  }

  private async withAdmin<T>(
    operation: string,
    action: (admin: Admin) => Promise<T>,
  ): Promise<T> {
    try {
      const admin = await this.ensureConnected();
      return await action(admin);
    } catch (error) {
      if (error instanceof KafkaAdminUnavailableError) {
        throw error;
      }

      throw createAdminUnavailableError(
        `Kafka Admin no pudo ${operation}.`,
        error,
      );
    }
  }

  private async ensureConnected(): Promise<Admin> {
    if (this.connected && this.admin) {
      return this.admin;
    }

    if (!this.connection) {
      this.connection = this.openConnection().catch((error: unknown) => {
        this.connection = undefined;
        throw error;
      });
    }

    return this.connection;
  }

  private async openConnection(): Promise<Admin> {
    const admin = this.createAdmin();
    const timeoutMs = this.resolveConnectionTimeout();
    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
      await new Promise<void>((resolve, reject) => {
        timer = setTimeout(() => {
          reject(
            new Error(`La conexión con Kafka excedió ${timeoutMs} ms.`),
          );
        }, timeoutMs);

        if (typeof timer.unref === 'function') {
          timer.unref();
        }

        admin.connect().then(
          () => resolve(),
          (error: unknown) => reject(error),
        );
      });

      this.connected = true;
      return admin;
    } catch (error) {
      this.connected = false;
      await this.safeDisconnect(admin);

      if (this.admin === admin) {
        this.admin = undefined;
      }

      throw createAdminUnavailableError(
        'No fue posible establecer la conexión con Kafka Admin.',
        error,
      );
    } finally {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  }

  private createAdmin(): Admin {
    if (this.admin) {
      return this.admin;
    }

    this.admin = new Kafka(this.buildKafkaConfig()).admin();
    return this.admin;
  }

  private buildKafkaConfig(): KafkaConfig {
    const settings = (this.settings ?? {}) as unknown as KafkaAdminSettingsShape;
    const brokers = normalizeBrokers(
      settings.brokers ?? settings.bootstrapServers,
    );

    if (brokers.length === 0) {
      throw new Error(
        'KafkaAdminSettings no define brokers para el cliente administrador.',
      );
    }

    const config: KafkaConfig = {
      clientId: readText(settings.clientId) ?? DEFAULT_ADMIN_CLIENT_ID,
      brokers,
      connectionTimeout:
        readFirstPositiveInteger(
          settings.connectionTimeoutMs,
          settings.connectionTimeout,
        ) ?? DEFAULT_CONNECTION_TIMEOUT_MS,
      requestTimeout:
        readFirstPositiveInteger(
          settings.requestTimeoutMs,
          settings.requestTimeout,
        ) ?? DEFAULT_REQUEST_TIMEOUT_MS,
      retry: { retries: 0 },
      logLevel: settings.logLevel ?? logLevel.NOTHING,
    };

    if (settings.ssl !== undefined) {
      config.ssl = settings.ssl;
    }

    if (settings.sasl !== undefined) {
      config.sasl = settings.sasl;
    }

    return config;
  }

  private resolveConnectionTimeout(): number {
    const settings = (this.settings ?? {}) as unknown as KafkaAdminSettingsShape;

    return (
      readFirstPositiveInteger(
        settings.connectionTimeoutMs,
        settings.connectionTimeout,
      ) ?? DEFAULT_CONNECTION_TIMEOUT_MS
    );
  }

  private async safeDisconnect(admin: Admin): Promise<void> {
    try {
      await admin.disconnect();
    } catch {
      // El fallo original de conexión es el que debe conservarse como causa.
    }
  }
}

export {
  KafkajsAdminClient as KafkaJsAdminClient,
  KafkajsAdminClient as KafkaAdminClientAdapter,
};

export default KafkajsAdminClient;

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-producer.client.ts ===
import { Injectable, Logger } from '@nestjs/common';
import { Kafka, logLevel } from 'kafkajs';
import type {
  KafkaConfig,
  Message,
  Producer,
  ProducerRecord,
  RecordMetadata,
} from 'kafkajs';

import {
  KafkaProducerClient,
  type KafkaProducerRecord,
  type KafkaProducerDelivery,
} from '../../application/ports/kafka-producer-client.port';
import { KafkaPublishError } from './kafka-producer.errors';
import type { KafkaProducerSettings } from './kafka-settings';

type UnknownRecord = Record<string, unknown>;

interface ResolvedProducerSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
  readonly acks: number;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
  readonly retries: number;
  readonly maxInFlightRequests: number;
  readonly idempotent: boolean;
  readonly ssl: boolean;
  readonly sasl?: unknown;
}

const DEFAULT_BROKERS = ['localhost:9092'] as const;
const DEFAULT_TOPIC = 'orders.events';
const DEFAULT_CLIENT_ID = 'orders-events-api';
const DEFAULT_CONNECTION_TIMEOUT_MS = 10_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
const DEFAULT_RETRIES = 5;
const DEFAULT_MAX_IN_FLIGHT_REQUESTS = 5;

function asRecord(value: unknown): UnknownRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }

  return value as UnknownRecord;
}

function readText(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
}

function readBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') {
      return true;
    }
    if (normalized === 'false') {
      return false;
    }
  }

  return undefined;
}

function readBrokers(value: unknown): string[] | undefined {
  const source = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];

  const brokers = source
    .filter((broker): broker is string => typeof broker === 'string')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : undefined;
}

function normalizeAcks(value: unknown): number {
  if (typeof value === 'number' && [-1, 0, 1].includes(value)) {
    return value;
  }

  const normalized = readText(value)?.toLowerCase();

  if (normalized === 'all' || normalized === '-1') {
    return -1;
  }

  if (normalized === '0' || normalized === 'none') {
    return 0;
  }

  if (normalized === '1' || normalized === 'leader') {
    return 1;
  }

  return -1;
}

function hasKafkaPublishErrorShape(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === 'KafkaPublishError' ||
      error.constructor?.name === 'KafkaPublishError')
  );
}

/**
 * Adaptador KafkaJS del puerto de salida de eventos. La conexión se abre de
 * forma perezosa y se comparte entre todas las publicaciones concurrentes.
 *
 * Las settings llegan por constructor: el módulo raíz instancia este adaptador
 * con `new KafkajsProducerClient(settings.producer)`, así que no se depende de
 * ningún token de inyección que el contenedor deba resolver al arrancar.
 */
@Injectable()
export class KafkajsProducerClient extends KafkaProducerClient {
  private readonly logger = new Logger(KafkajsProducerClient.name);
  private readonly resolvedSettings: ResolvedProducerSettings;
  private producerInstance?: Producer;
  private connectionPromise?: Promise<Producer>;

  constructor(private readonly settings: KafkaProducerSettings) {
    super();
    this.resolvedSettings = this.resolveSettings(settings);
  }

  /**
   * Garantiza que exista una única conexión activa. Si varios envíos llegan
   * mientras Kafka negocia la conexión, todos esperan la misma promesa.
   */
  async connect(): Promise<void> {
    await this.getProducer();
  }

  async send(record: KafkaProducerRecord): Promise<KafkaProducerDelivery> {
    const topic = this.resolveTopic(record);

    try {
      const producer = await this.getProducer();
      const producerRecord = this.toProducerRecord(record, topic);
      const metadata = await producer.send(producerRecord);

      return this.toConfirmation(metadata, topic);
    } catch (error) {
      if (hasKafkaPublishErrorShape(error)) {
        throw error;
      }

      throw this.createPublishError(
        `No se pudo publicar el evento en Kafka (topic=${topic})`,
        error,
      );
    }
  }

  async publish(record: KafkaProducerRecord): Promise<KafkaProducerDelivery> {
    return this.send(record);
  }

  async produce(record: KafkaProducerRecord): Promise<KafkaProducerDelivery> {
    return this.send(record);
  }

  /**
   * Cierra el productor de forma idempotente. Si la conexión todavía estaba
   * en curso, espera su resultado para no dejar sockets abiertos.
   */
  async disconnect(): Promise<void> {
    const activeProducer = this.producerInstance;
    const pendingConnection = this.connectionPromise;

    this.producerInstance = undefined;
    this.connectionPromise = undefined;

    if (activeProducer) {
      await this.safeDisconnect(activeProducer);
      return;
    }

    if (!pendingConnection) {
      return;
    }

    try {
      const producer = await pendingConnection;
      await this.safeDisconnect(producer);
    } catch {
      // La conexión falló antes de completarse; no hay recursos que liberar.
    }
  }

  async close(): Promise<void> {
    await this.disconnect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.disconnect();
  }

  private async getProducer(): Promise<Producer> {
    if (this.producerInstance) {
      return this.producerInstance;
    }

    if (!this.connectionPromise) {
      const pendingConnection = this.openConnection();
      this.connectionPromise = pendingConnection;

      pendingConnection.catch(() => {
        if (this.connectionPromise === pendingConnection) {
          this.connectionPromise = undefined;
        }
      });
    }

    return this.connectionPromise;
  }

  private async openConnection(): Promise<Producer> {
    const producer = this.createKafka().producer({
      allowAutoTopicCreation: false,
      idempotent: this.resolvedSettings.idempotent,
      maxInFlightRequests: this.resolvedSettings.maxInFlightRequests,
      retry: { retries: this.resolvedSettings.retries },
    });

    await producer.connect();
    this.producerInstance = producer;
    this.logger.log(
      `Productor Kafka conectado (clientId=${this.resolvedSettings.clientId}, topic=${this.resolvedSettings.topic})`,
    );

    return producer;
  }

  private createKafka(): Kafka {
    const config: KafkaConfig = {
      clientId: this.resolvedSettings.clientId,
      brokers: [...this.resolvedSettings.brokers],
      connectionTimeout: this.resolvedSettings.connectionTimeoutMs,
      requestTimeout: this.resolvedSettings.requestTimeoutMs,
      retry: { retries: this.resolvedSettings.retries },
      logLevel: logLevel.WARN,
    };

    if (this.resolvedSettings.ssl) {
      config.ssl = true;
    }

    if (this.resolvedSettings.sasl !== undefined) {
      config.sasl = this.resolvedSettings.sasl as KafkaConfig['sasl'];
    }

    return new Kafka(config);
  }

  private resolveSettings(settings: KafkaProducerSettings): ResolvedProducerSettings {
    const source = asRecord(settings);
    const retry = asRecord(source.retry);

    return {
      clientId:
        readText(source.clientId) ??
        readText(process.env.KAFKA_CLIENT_ID) ??
        DEFAULT_CLIENT_ID,
      brokers:
        readBrokers(source.brokers) ??
        readBrokers(process.env.KAFKA_BROKERS) ??
        [...DEFAULT_BROKERS],
      topic:
        readText(source.topic) ??
        readText(source.topicName) ??
        DEFAULT_TOPIC,
      acks: normalizeAcks(source.acks ?? source.acksMode),
      connectionTimeoutMs:
        readNumber(source.connectionTimeoutMs) ??
        readNumber(source.connectionTimeout) ??
        DEFAULT_CONNECTION_TIMEOUT_MS,
      requestTimeoutMs:
        readNumber(source.timeoutMs) ??
        readNumber(source.timeout) ??
        DEFAULT_REQUEST_TIMEOUT_MS,
      retries: readNumber(retry.retries) ?? DEFAULT_RETRIES,
      maxInFlightRequests:
        readNumber(source.maxInFlightRequests) ??
        DEFAULT_MAX_IN_FLIGHT_REQUESTS,
      idempotent: readBoolean(source.idempotent) ?? false,
      ssl: readBoolean(source.ssl) ?? false,
      sasl: source.sasl,
    };
  }

  private resolveTopic(record: KafkaProducerRecord): string {
    const source = asRecord(record);

    return (
      readText(source.topic) ??
      readText(source.topicName) ??
      this.resolvedSettings.topic
    );
  }

  private toProducerRecord(
    record: KafkaProducerRecord,
    topic: string,
  ): ProducerRecord {
    const source = asRecord(record);
    const rawMessages =
      Array.isArray(source.messages) && source.messages.length > 0
        ? source.messages
        : [source];

    return {
      topic,
      acks: this.resolvedSettings.acks,
      timeout: this.resolvedSettings.requestTimeoutMs,
      messages: rawMessages.map((message) => this.toMessage(message)),
    };
  }

  private toMessage(input: unknown): Message {
    const source = asRecord(input);
    const message: Message = {
      value: this.serializeValue(
        source.value ?? source.payload ?? source.body ?? '',
      ),
    };

    const rawKey = source.key ?? source.partitionKey;
    if (rawKey !== undefined && rawKey !== null) {
      message.key = this.serializeKey(rawKey);
    }

    const partition = readNumber(source.partition);
    if (partition !== undefined) {
      message.partition = partition;
    }

    if (
      typeof source.headers === 'object' &&
      source.headers !== null &&
      !Array.isArray(source.headers)
    ) {
      message.headers = source.headers as Message['headers'];
    }

    const timestamp = readText(source.timestamp);
    if (timestamp !== undefined) {
      message.timestamp = timestamp;
    }

    return message;
  }

  private serializeValue(value: unknown): string | Buffer | null {
    if (value === undefined || value === null) {
      return null;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (Buffer.isBuffer(value)) {
      return value;
    }

    if (value instanceof Uint8Array) {
      return Buffer.from(value);
    }

    if (typeof value === 'object') {
      const serialized = JSON.stringify(value);
      return serialized === undefined ? String(value) : serialized;
    }

    return String(value);
  }

  private serializeKey(value: unknown): string | Buffer {
    if (Buffer.isBuffer(value)) {
      return value;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (value instanceof Uint8Array) {
      return Buffer.from(value);
    }

    if (typeof value === 'object') {
      const serialized = JSON.stringify(value);
      return serialized === undefined ? String(value) : serialized;
    }

    return String(value);
  }

  private toConfirmation(
    metadata: readonly RecordMetadata[],
    requestedTopic: string,
  ): KafkaProducerDelivery {
    const first = metadata[0];
    const topic = first?.topicName ?? requestedTopic;
    const offset = first?.offset ?? '0';

    const confirmation = {
      acknowledged: true,
      success: true,
      topic,
      topicName: topic,
      partition: first?.partition ?? 0,
      offset,
      timestamp: first?.timestamp ?? null,
      baseOffset: first?.baseOffset ?? offset,
      logAppendTime: first?.logAppendTime ?? null,
      logStartOffset: first?.logStartOffset ?? null,
      metadata,
    };

    return confirmation as unknown as KafkaProducerDelivery;
  }

  private createPublishError(message: string, cause: unknown): Error {
    const PublishError = KafkaPublishError as unknown as new (
      message: string,
      cause?: unknown,
    ) => Error;

    return new PublishError(message, cause);
  }

  private async safeDisconnect(producer: Producer): Promise<void> {
    try {
      await producer.disconnect();
      this.logger.log('Productor Kafka desconectado');
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Error al cerrar el productor Kafka: ${detail}`);
    }
  }
}

/** Referencia explícita al puerto que este adaptador satisface. */
export type KafkajsProducerClientPort = KafkaProducerClient;

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-consumer.client.ts ===
import { Logger, Optional } from '@nestjs/common';
import {
  Consumer,
  ConsumerConfig,
  EachMessagePayload,
  Kafka,
  KafkaConfig,
} from 'kafkajs';
import type { KafkaMessage } from '../../application/ports/kafka-consumer-client.port';
import type { KafkaConsumerSettings, OrderKafkaSettings as OrdersKafkaSettings } from './kafka-settings';

type KafkaMessageHandler = (message: KafkaMessage) => Promise<void>;
type UnknownRecord = Record<string, unknown>;

interface KafkaConsumerSubscription {
  readonly topic: string;
  readonly groupId: string;
  readonly fromBeginning: boolean;
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): UnknownRecord | undefined {
  return isRecord(value) ? value : undefined;
}

function readText(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function readBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') {
    return true;
  }
  if (normalized === 'false' || normalized === '0') {
    return false;
  }

  return undefined;
}

function toPositiveInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0
      ? Math.floor(value)
      : undefined;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0
      ? Math.floor(parsed)
      : undefined;
  }

  return undefined;
}

function toNonNegativeInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0
      ? Math.floor(value)
      : undefined;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0
      ? Math.floor(parsed)
      : undefined;
  }

  return undefined;
}

function readTextSetting(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): string | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = readText(record[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return undefined;
}

function readBooleanSetting(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): boolean | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = readBoolean(record[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return undefined;
}

function readPositiveIntegerSetting(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): number | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = toPositiveInteger(record[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return undefined;
}

function readNonNegativeIntegerSetting(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): number | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = toNonNegativeInteger(record[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return undefined;
}

function requireText(value: unknown, field: string): string {
  const normalized = readText(value);
  if (normalized === undefined) {
    throw new TypeError(`El campo ${field} de la suscripción Kafka es obligatorio.`);
  }

  return normalized;
}

function parseBrokers(value: unknown): string[] {
  const brokers: string[] = [];

  if (typeof value === 'string') {
    for (const candidate of value.split(',')) {
      const broker = readText(candidate);
      if (broker !== undefined) {
        brokers.push(broker);
      }
    }
    return brokers;
  }

  if (Array.isArray(value)) {
    for (const candidate of value) {
      const broker = readText(candidate);
      if (broker !== undefined) {
        brokers.push(broker);
      }
    }
  }

  return brokers;
}

function toEnvironmentKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .toUpperCase();
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (isRecord(error) && typeof error.message === 'string') {
    return error.message;
  }

  return String(error);
}

function toBinary(value: unknown): string | Uint8Array | null {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value instanceof Uint8Array) {
    return value;
  }

  return String(value);
}

function normalizeHeaderValue(value: unknown): unknown {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (Buffer.isBuffer(value)) {
    return value.toString('utf8');
  }

  if (value instanceof Uint8Array) {
    return Buffer.from(value).toString('utf8');
  }

  if (Array.isArray(value)) {
    const normalized: unknown[] = [];
    for (const entry of value) {
      const item = normalizeHeaderValue(entry);
      if (item !== undefined) {
        normalized.push(item);
      }
    }
    return normalized;
  }

  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }

  return String(value);
}

function normalizeHeaders(value: unknown): Readonly<Record<string, unknown>> {
  const source = asRecord(value);
  if (!source) {
    return Object.freeze({});
  }

  const headers: Record<string, unknown> = {};
  for (const [name, headerValue] of Object.entries(source)) {
    const normalized = normalizeHeaderValue(headerValue);
    if (normalized !== undefined) {
      headers[name] = normalized;
    }
  }

  return Object.freeze(headers);
}

function toKafkaMessage(payload: EachMessagePayload): KafkaMessage {
  return {
    topic: payload.topic,
    partition: payload.partition,
    offset: payload.message.offset,
    key: toBinary(payload.message.key),
    value: toBinary(payload.message.value),
    headers: normalizeHeaders(payload.message.headers),
    timestamp: payload.message.timestamp,
  };
}

export class KafkajsConsumerClient {
  private readonly logger = new Logger(KafkajsConsumerClient.name);
  private readonly settings?: KafkaConsumerSettings | OrdersKafkaSettings;
  private readonly providedKafka?: Kafka;

  private kafka?: Kafka;
  private consumer?: Consumer;
  private groupId?: string;
  private subscription?: KafkaConsumerSubscription;
  private connected = false;
  private running = false;
  private subscribed = false;
  private connectPromise: Promise<void> | null = null;
  private stopPromise: Promise<void> | null = null;
  private disconnectPromise: Promise<void> | null = null;
  private processingTail: Promise<void> = Promise.resolve();

  constructor(
    @Optional() settings?: KafkaConsumerSettings | OrdersKafkaSettings,
    @Optional() kafkaClient?: Kafka,
  ) {
    this.settings = settings;
    this.providedKafka = kafkaClient;
  }

  async connect(): Promise<void> {
    if (this.connected && this.consumer) {
      return;
    }

    if (this.connectPromise) {
      await this.connectPromise;
      return;
    }

    const groupId =
      this.subscription?.groupId ??
      this.groupId ??
      this.resolveGroupId();

    const connection = (async (): Promise<void> => {
      const consumer = this.consumerFor(groupId);
      await consumer.connect();
      this.connected = true;
    })();

    this.connectPromise = connection;

    try {
      await connection;
    } catch (error) {
      const failedConsumer = this.consumer;

      this.connected = false;
      this.running = false;
      this.subscribed = false;
      this.consumer = undefined;
      this.groupId = undefined;

      if (failedConsumer) {
        try {
          await failedConsumer.disconnect();
        } catch (disconnectError) {
          if (!this.isIgnorableDisconnectError(disconnectError)) {
            this.logger.warn(
              `No fue posible limpiar el consumidor tras un fallo de conexión: ${errorMessage(disconnectError)}`,
            );
          }
        }
      }

      throw error;
    } finally {
      this.connectPromise = null;
    }
  }

  async subscribe(
    subscriptionOrTopic: KafkaConsumerSubscription | string,
    groupId?: string,
    fromBeginning?: boolean,
  ): Promise<void> {
    if (this.running) {
      throw new Error(
        'No se puede cambiar la suscripción mientras el consumidor está procesando mensajes.',
      );
    }

    const subscription = this.normalizeSubscription(
      subscriptionOrTopic,
      groupId,
      fromBeginning,
    );

    if (
      this.subscribed &&
      this.subscription &&
      (this.subscription.topic !== subscription.topic ||
        this.subscription.groupId !== subscription.groupId ||
        this.subscription.fromBeginning !== subscription.fromBeginning)
    ) {
      throw new Error(
        'El consumidor ya tiene una suscripción activa. Debe detenerse y desconectarse antes de cambiarla.',
      );
    }

    this.subscription = subscription;
    await this.connect();

    const consumer = this.consumerFor(subscription.groupId);

    if (!this.subscribed) {
      await consumer.subscribe({
        topic: subscription.topic,
        fromBeginning: subscription.fromBeginning,
      });
      this.subscribed = true;
    }
  }

  async run(handler: KafkaMessageHandler): Promise<void> {
    if (this.running) {
      return;
    }

    if (typeof handler !== 'function') {
      throw new TypeError('El handler de mensajes Kafka debe ser una función.');
    }

    this.running = true;

    try {
      await this.connect();

      if (!this.subscription) {
        this.subscription = this.normalizeSubscription(this.resolveTopic());
      }

      const subscription = this.subscription;
      const consumer = this.consumerFor(subscription.groupId);

      if (!this.subscribed) {
        await consumer.subscribe({
          topic: subscription.topic,
          fromBeginning: subscription.fromBeginning,
        });
        this.subscribed = true;
      }

      const records = this.settingsRecords();
      const autoCommit =
        readBooleanSetting(records, ['autoCommit']) ?? true;
      const concurrency =
        readPositiveIntegerSetting(records, [
          'partitionsConsumedConcurrently',
        ]) ?? 1;

      await consumer.run({
        autoCommit,
        partitionsConsumedConcurrently: concurrency,
        eachMessage: async (payload: EachMessagePayload): Promise<void> => {
          await this.enqueue(handler, toKafkaMessage(payload));
        },
      });
    } catch (error) {
      this.running = false;
      throw error;
    }
  }

  async stop(): Promise<void> {
    if (this.stopPromise) {
      await this.stopPromise;
      return;
    }

    const operation = this.performStop();
    this.stopPromise = operation;

    try {
      await operation;
    } finally {
      this.stopPromise = null;
    }
  }

  async disconnect(): Promise<void> {
    if (this.disconnectPromise) {
      await this.disconnectPromise;
      return;
    }

    const operation = (async (): Promise<void> => {
      let failure: unknown;
      let hasFailure = false;

      try {
        await this.stop();
      } catch (error) {
        failure = error;
        hasFailure = true;
      }

      const consumer = this.consumer;
      if (consumer) {
        try {
          await consumer.disconnect();
        } catch (error) {
          if (!this.isIgnorableDisconnectError(error) && !hasFailure) {
            failure = error;
            hasFailure = true;
          }
        }
      }

      this.consumer = undefined;
      this.groupId = undefined;
      this.connected = false;
      this.running = false;
      this.subscribed = false;

      if (hasFailure) {
        throw failure;
      }
    })();

    this.disconnectPromise = operation;

    try {
      await operation;
    } finally {
      this.disconnectPromise = null;
    }
  }

  async onModuleDestroy(): Promise<void> {
    try {
      await this.disconnect();
    } catch (error) {
      if (!this.isIgnorableDisconnectError(error)) {
        this.logger.warn(
          `La desconexión del consumidor Kafka finalizó con un error: ${errorMessage(error)}`,
        );
      }
    }
  }

  private async performStop(): Promise<void> {
    const consumer = this.consumer;
    this.running = false;

    if (!consumer) {
      this.connected = false;
      return;
    }

    try {
      await consumer.stop();
    } catch (error) {
      if (!this.isIgnorableStopError(error)) {
        throw error;
      }
    } finally {
      this.running = false;
    }
  }

  private enqueue(
    handler: KafkaMessageHandler,
    message: KafkaMessage,
  ): Promise<void> {
    const result = this.processingTail.then(() => handler(message));

    this.processingTail = result.then(
      () => undefined,
      () => undefined,
    );

    return result;
  }

  private consumerFor(groupId: string): Consumer {
    if (this.consumer) {
      if (this.groupId === groupId) {
        return this.consumer;
      }

      throw new Error(
        `El consumidor ya está asociado al grupo ${this.groupId ?? 'desconocido'} y no puede cambiarse a ${groupId} sin desconectarlo.`,
      );
    }

    const config: ConsumerConfig = {
      groupId,
      sessionTimeout: this.resolveTimeout(
        ['sessionTimeoutMs', 'sessionTimeout'],
        30000,
      ),
      heartbeatInterval: this.resolveTimeout(
        ['heartbeatIntervalMs', 'heartbeatInterval'],
        3000,
      ),
      retry: {
        retries: this.resolveRetryCount(),
        initialRetryTime: this.resolveTimeout(
          ['initialRetryTimeMs', 'initialRetryTime'],
          300,
        ),
        maxRetryTime: this.resolveTimeout(
          ['maxRetryTimeMs', 'maxRetryTime'],
          30000,
        ),
      },
    };

    const consumer = this.resolveKafka().consumer(config);
    this.consumer = consumer;
    this.groupId = groupId;
    this.connected = false;
    this.subscribed = false;

    return consumer;
  }

  private resolveKafka(): Kafka {
    if (this.kafka) {
      return this.kafka;
    }

    if (this.providedKafka) {
      this.kafka = this.providedKafka;
      return this.kafka;
    }

    const ssl = this.resolveSsl();
    const sasl = this.resolveSasl();

    const config: KafkaConfig = {
      clientId: this.resolveClientId(),
      brokers: this.resolveBrokers(),
      connectionTimeout: this.resolveTimeout(
        ['connectionTimeoutMs', 'connectionTimeout'],
        10000,
      ),
      authenticationTimeout: this.resolveTimeout(
        ['authenticationTimeoutMs', 'authenticationTimeout'],
        10000,
      ),
      requestTimeout: this.resolveTimeout(
        ['requestTimeoutMs', 'requestTimeout'],
        30000,
      ),
      retry: {
        retries: this.resolveRetryCount(),
        initialRetryTime: this.resolveTimeout(
          ['initialRetryTimeMs', 'initialRetryTime'],
          300,
        ),
        maxRetryTime: this.resolveTimeout(
          ['maxRetryTimeMs', 'maxRetryTime'],
          30000,
        ),
      },
      ...(ssl !== undefined ? { ssl } : {}),
      ...(sasl !== undefined ? { sasl } : {}),
    };

    this.kafka = new Kafka(config);
    return this.kafka;
  }

  private normalizeSubscription(
    subscriptionOrTopic: KafkaConsumerSubscription | string,
    groupId?: string,
    fromBeginning?: boolean,
  ): KafkaConsumerSubscription {
    if (typeof subscriptionOrTopic === 'string') {
      const topic = requireText(subscriptionOrTopic, 'topic');
      const resolvedGroupId =
        readText(groupId) ?? this.resolveGroupId();
      const resolvedFromBeginning =
        fromBeginning ?? this.resolveFromBeginning();

      return Object.freeze({
        topic,
        groupId: resolvedGroupId,
        fromBeginning: resolvedFromBeginning,
      });
    }

    if (
      subscriptionOrTopic === null ||
      typeof subscriptionOrTopic !== 'object'
    ) {
      throw new TypeError('La suscripción de Kafka no es válida.');
    }

    const subscription = subscriptionOrTopic as KafkaConsumerSubscription;
    const topic = requireText(subscription.topic, 'topic');
    const resolvedGroupId =
      readText(groupId) ??
      readText(subscription.groupId) ??
      this.resolveGroupId();
    const resolvedFromBeginning =
      fromBeginning ??
      (typeof subscription.fromBeginning === 'boolean'
        ? subscription.fromBeginning
        : this.resolveFromBeginning());

    return Object.freeze({
      topic,
      groupId: resolvedGroupId,
      fromBeginning: resolvedFromBeginning,
    });
  }

  private settingsRecords(): UnknownRecord[] {
    const root = asRecord(this.settings);
    if (!root) {
      return [];
    }

    const records: UnknownRecord[] = [];
    const add = (record: UnknownRecord | undefined): void => {
      if (record && records.indexOf(record) === -1) {
        records.push(record);
      }
    };

    add(root);

    for (const key of [
      'consumer',
      'client',
      'kafka',
      'admin',
      'producer',
      'config',
    ]) {
      add(asRecord(root[key]));
    }

    const initialRecords = records.slice();
    for (const record of initialRecords) {
      add(asRecord(record.retry));
    }

    return records;
  }

  private resolveBrokers(): string[] {
    const environmentBrokers = parseBrokers(process.env.KAFKA_BROKERS);
    if (environmentBrokers.length > 0) {
      return environmentBrokers;
    }

    for (const record of this.settingsRecords()) {
      for (const key of [
        'brokers',
        'bootstrapServers',
        'bootstrap.servers',
      ]) {
        const brokers = parseBrokers(record[key]);
        if (brokers.length > 0) {
          return brokers;
        }
      }
    }

    return ['localhost:9092'];
  }

  private resolveGroupId(): string {
    const environmentGroupId = readText(process.env.KAFKA_GROUP_ID);
    if (environmentGroupId !== undefined) {
      return environmentGroupId;
    }

    return (
      readTextSetting(this.settingsRecords(), ['groupId', 'group']) ??
      'orders-live-ui'
    );
  }

  private resolveClientId(): string {
    const environmentClientId = readText(process.env.KAFKA_CLIENT_ID);
    if (environmentClientId !== undefined) {
      return environmentClientId;
    }

    return (
      readTextSetting(this.settingsRecords(), ['clientId']) ??
      'orders-realtime-api'
    );
  }

  private resolveFromBeginning(): boolean {
    const environmentValue = readBoolean(
      process.env.KAFKA_FROM_BEGINNING,
    );
    if (environmentValue !== undefined) {
      return environmentValue;
    }

    return (
      readBooleanSetting(this.settingsRecords(), ['fromBeginning']) ??
      false
    );
  }

  private resolveRetryCount(): number {
    const environmentRetries = toNonNegativeInteger(
      process.env.KAFKA_RETRIES,
    );
    if (environmentRetries !== undefined) {
      return environmentRetries;
    }

    return (
      readNonNegativeIntegerSetting(this.settingsRecords(), ['retries']) ??
      5
    );
  }

  private resolveTimeout(
    keys: readonly string[],
    fallback: number,
  ): number {
    for (const key of keys) {
      const environmentValue = toPositiveInteger(
        process.env[`KAFKA_${toEnvironmentKey(key)}`],
      );
      if (environmentValue !== undefined) {
        return environmentValue;
      }
    }

    return (
      readPositiveIntegerSetting(this.settingsRecords(), keys) ?? fallback
    );
  }

  private resolveSsl(): KafkaConfig['ssl'] | undefined {
    const environmentSsl = readBoolean(process.env.KAFKA_SSL);
    if (environmentSsl !== undefined) {
      return environmentSsl;
    }

    for (const record of this.settingsRecords()) {
      const candidate = record.ssl;
      if (typeof candidate === 'boolean') {
        return candidate;
      }
      if (isRecord(candidate)) {
        return candidate as unknown as KafkaConfig['ssl'];
      }
    }

    return undefined;
  }

  private resolveSasl(): KafkaConfig['sasl'] | undefined {
    for (const record of this.settingsRecords()) {
      const candidate = asRecord(record.sasl);
      if (!candidate) {
        continue;
      }

      const mechanism = readText(candidate.mechanism);
      const username = readText(candidate.username);
      const password =
        typeof candidate.password === 'string'
          ? candidate.password
          : undefined;

      if (
        mechanism !== undefined &&
        username !== undefined &&
        password !== undefined
      ) {
        return {
          mechanism: mechanism.toLowerCase().replace(/_/g, '-'),
          username,
          password,
        } as unknown as KafkaConfig['sasl'];
      }
    }

    const mechanism = readText(process.env.KAFKA_SASL_MECHANISM);
    const username = readText(process.env.KAFKA_SASL_USERNAME);
    const password =
      typeof process.env.KAFKA_SASL_PASSWORD === 'string'
        ? process.env.KAFKA_SASL_PASSWORD
        : undefined;

    if (
      mechanism !== undefined &&
      username !== undefined &&
      password !== undefined
    ) {
      return {
        mechanism: mechanism.toLowerCase().replace(/_/g, '-'),
        username,
        password,
      } as unknown as KafkaConfig['sasl'];
    }

    return undefined;
  }

  private resolveTopic(): string {
    const environmentTopic = readText(process.env.KAFKA_TOPIC);
    if (environmentTopic !== undefined) {
      return environmentTopic;
    }

    return (
      readTextSetting(this.settingsRecords(), ['topic', 'topicName']) ??
      'orders.events'
    );
  }

  private isIgnorableStopError(error: unknown): boolean {
    const reason = errorMessage(error);
    return /not\s+running|not\s+connected|disconnected|already\s+stopped|consumer.*stopped/i.test(
      reason,
    );
  }

  private isIgnorableDisconnectError(error: unknown): boolean {
    const reason = errorMessage(error);
    return /not\s+connected|disconnected|already\s+disconnected|consumer.*closed|connection.*closed/i.test(
      reason,
    );
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/orders-kafka.runtime.ts ===
import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  OnModuleDestroy,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import { KafkaOrderEventConsumer } from './kafka-order-event-consumer';
import type { KafkaConsumerSettings, OrderKafkaSettings as OrdersKafkaSettings } from './kafka-settings';
import { KafkaTopicProvisioner } from './kafka-topic-provisioner';
import type { TopicProvisioningRequest } from './topic-provisioning.models';

type UnknownRecord = Record<string, unknown>;

export class OrdersKafkaStartupError extends Error {
  override readonly name = 'OrdersKafkaStartupError';

  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class OrdersKafkaShutdownError extends Error {
  override readonly name = 'OrdersKafkaShutdownError';

  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): string | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }
  }

  return undefined;
}

function readNumber(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): number | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
      }

      if (typeof value === 'string' && value.trim().length > 0) {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) {
          return parsed;
        }
      }
    }
  }

  return undefined;
}

function readUnknown(
  records: readonly UnknownRecord[],
  keys: readonly string[],
): unknown {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (value !== undefined && value !== null) {
        return value;
      }
    }
  }

  return undefined;
}

function environmentInteger(name: string): number | undefined {
  const raw = process.env[name];
  if (!raw) {
    return undefined;
  }

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.trunc(parsed);
}

function positiveInteger(value: number | undefined): number | undefined {
  if (value === undefined || value <= 0) {
    return undefined;
  }

  return Math.trunc(value);
}

/**
 * Construye una solicitud completa aunque la configuración sólo exponga el
 * subconjunto de propiedades del consumidor. El aprovisionador sigue siendo
 * responsable de validar la solicitud antes de contactar al broker.
 */
export function buildTopicProvisioningRequest(
  settings?: OrdersKafkaSettings | KafkaConsumerSettings,
): TopicProvisioningRequest {
  const root: UnknownRecord = isRecord(settings)
    ? (settings as unknown as UnknownRecord)
    : {};
  const explicitRequest: UnknownRecord = isRecord(root.provisioningRequest)
    ? root.provisioningRequest
    : isRecord(root.topicProvisioning)
      ? root.topicProvisioning
      : {};

  const records: UnknownRecord[] = [
    explicitRequest,
    isRecord(root.provisioning) ? root.provisioning : {},
    isRecord(root.topicProvisioning) ? root.topicProvisioning : {},
    root,
    isRecord(root.topic) ? root.topic : {},
    isRecord(root.consumer) ? root.consumer : {},
    isRecord(root.kafka) ? root.kafka : {},
  ];

  const topic =
    readString(records, ['topic', 'topicName', 'name']) ??
    process.env.KAFKA_TOPIC?.trim() ??
    'orders.events';

  const partitions =
    positiveInteger(
      readNumber(records, [
        'numPartitions',
        'partitions',
        'partitionCount',
        'topicPartitions',
      ]),
    ) ??
    environmentInteger('KAFKA_TOPIC_PARTITIONS') ??
    1;

  const replicationFactor =
    positiveInteger(
      readNumber(records, [
        'replicationFactor',
        'replicas',
        'replication',
      ]),
    ) ??
    environmentInteger('KAFKA_TOPIC_REPLICATION_FACTOR') ??
    1;

  const request: UnknownRecord = {
    topic,
    topicName: topic,
    partitions,
    numPartitions: partitions,
    replicationFactor,
  };

  const configEntries = readUnknown(records, [
    'configEntries',
    'topicConfigEntries',
  ]);

  if (configEntries !== undefined) {
    request.configEntries = configEntries;
  }

  // Las propiedades explícitas de configuración conservan cualquier opción
  // adicional que el aprovisionador soporte sin acoplar este runtime a KafkaJS.
  return {
    ...request,
    ...explicitRequest,
    topic,
    topicName:
      readString([explicitRequest], ['topic', 'topicName']) ?? topic,
  } as unknown as TopicProvisioningRequest;
}

function topicNameOf(request: TopicProvisioningRequest): string {
  const record: UnknownRecord = isRecord(request)
    ? (request as unknown as UnknownRecord)
    : {};
  return (
    readString([record], ['topic', 'topicName']) ??
    process.env.KAFKA_TOPIC?.trim() ??
    'orders.events'
  );
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Injectable()
export class OrdersKafkaRuntime
  implements
    OnModuleInit,
    OnApplicationBootstrap,
    OnModuleDestroy,
    OnApplicationShutdown
{
  private readonly logger = new Logger(OrdersKafkaRuntime.name);
  private readonly settings?: OrdersKafkaSettings | KafkaConsumerSettings;

  private started = false;
  private consumerStarted = false;
  private startPromise: Promise<void> | null = null;
  private stopPromise: Promise<void> | null = null;

  constructor(
    private readonly topicProvisioner: KafkaTopicProvisioner,
    private readonly orderEventConsumer: KafkaOrderEventConsumer,
    @Optional() settings?: OrdersKafkaSettings | KafkaConsumerSettings,
  ) {
    this.settings = settings;
  }

  async onModuleInit(): Promise<void> {
    await this.start();
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.shutdownQuietly();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.shutdownQuietly();
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    if (this.startPromise) {
      await this.startPromise;
      return;
    }

    const request = buildTopicProvisioningRequest(this.settings);
    const pending = this.bootstrap(request);
    this.startPromise = pending;

    try {
      await pending;
      this.started = true;
    } finally {
      this.startPromise = null;
    }
  }

  async stop(): Promise<void> {
    if (this.stopPromise) {
      await this.stopPromise;
      return;
    }

    const pending = this.performStop();
    this.stopPromise = pending;

    try {
      await pending;
    } finally {
      this.stopPromise = null;
    }
  }

  isRunning(): boolean {
    return this.started;
  }

  private async bootstrap(
    request: TopicProvisioningRequest,
  ): Promise<void> {
    const topic = topicNameOf(request);

    // Primero se garantiza la existencia del topic: el consumidor nunca debe
    // arrancar contra un destino ausente ni depender de auto-creación del broker.
    try {
      await this.topicProvisioner.ensureTopic(request);
      this.logger.log(`Kafka topic "${topic}" is ready.`);
    } catch (error) {
      throw new OrdersKafkaStartupError(
        `Kafka topic "${topic}" could not be provisioned. Check KAFKA_BROKERS and broker availability.`,
        error,
      );
    }

    try {
      await this.orderEventConsumer.start();
      this.consumerStarted = true;
      this.logger.log('Kafka order-event consumer started.');
    } catch (error) {
      throw new OrdersKafkaStartupError(
        'The Kafka order-event consumer could not be started.',
        error,
      );
    }
  }

  private async performStop(): Promise<void> {
    const starting = this.startPromise;

    if (starting) {
      try {
        await starting;
      } catch {
        // El error de arranque ya fue propagado por start().
      }
    }

    if (!this.consumerStarted) {
      this.started = false;
      return;
    }

    this.consumerStarted = false;

    try {
      await this.orderEventConsumer.stop();
      this.logger.log('Kafka order-event consumer stopped.');
    } catch (error) {
      throw new OrdersKafkaShutdownError(
        'The Kafka order-event consumer did not stop cleanly.',
        error,
      );
    } finally {
      this.started = false;
    }
  }

  private async shutdownQuietly(): Promise<void> {
    try {
      await this.stop();
    } catch (error) {
      this.logger.error(
        `Kafka runtime shutdown failed: ${describeError(error)}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}

export {
  OrdersKafkaRuntime as KafkaOrdersRuntime,
  OrdersKafkaRuntime as OrdersKafkaLifecycle,
};

// === ARCHIVO: api/src/interfaces/http/http-error.filter.ts ===
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { InvalidOrderEventError as OrderEventValidationError } from '../../domain/order-event.errors';
import { KafkaPublishError } from '../../infrastructure/kafka/kafka-producer.errors';

interface ValidationFailure {
  readonly name?: string;
  readonly message?: string;
  readonly code?: unknown;
  readonly field?: unknown;
}

type UnknownRecord = Record<string, unknown>;

const KAFKA_NETWORK_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EHOSTUNREACH',
  'EPIPE',
]);

const SENSITIVE_RESPONSE_KEYS = new Set([
  'stack',
  'trace',
  'cause',
  'context',
]);

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function httpErrorName(status: number): string {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return 'Bad Request';
    case HttpStatus.UNAUTHORIZED:
      return 'Unauthorized';
    case HttpStatus.FORBIDDEN:
      return 'Forbidden';
    case HttpStatus.NOT_FOUND:
      return 'Not Found';
    case HttpStatus.CONFLICT:
      return 'Conflict';
    case HttpStatus.UNPROCESSABLE_ENTITY:
      return 'Unprocessable Entity';
    case HttpStatus.TOO_MANY_REQUESTS:
      return 'Too Many Requests';
    case HttpStatus.SERVICE_UNAVAILABLE:
      return 'Service Unavailable';
    default:
      return status >= 500 ? 'Internal Server Error' : 'Error';
  }
}

function normalizeMessage(value: unknown): string | string[] | undefined {
  if (typeof value === 'string') {
    return value;
  }

  if (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((entry) => typeof entry === 'string')
  ) {
    return value as string[];
  }

  return undefined;
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();
    const path = request?.originalUrl ?? request?.url ?? '';

    if (response.headersSent) {
      return;
    }

    if (this.isValidationFailure(exception)) {
      response
        .status(HttpStatus.BAD_REQUEST)
        .json(this.validationBody(exception, path));
      return;
    }

    if (this.isKafkaFailure(exception)) {
      this.logger.warn(
        `Kafka is unavailable while handling ${path}: ${describeError(exception)}`,
      );
      response
        .status(HttpStatus.SERVICE_UNAVAILABLE)
        .json(this.kafkaUnavailableBody(path));
      return;
    }

    if (exception instanceof HttpException) {
      this.handleHttpException(exception, response, path);
      return;
    }

    this.logger.error(
      `Unhandled error while processing ${path}: ${describeError(exception)}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
      timestamp: new Date().toISOString(),
      path,
    });
  }

  private isValidationFailure(
    exception: unknown,
  ): exception is ValidationFailure {
    if (exception instanceof OrderEventValidationError) {
      return true;
    }

    if (!isRecord(exception)) {
      return false;
    }

    return (
      exception.name === 'OrderEventValidationError' ||
      exception.name === 'InvalidOrderEventError'
    );
  }

  private isKafkaFailure(exception: unknown, depth = 0): boolean {
    if (exception instanceof KafkaPublishError) {
      return true;
    }

    if (!isRecord(exception) || depth > 3) {
      return false;
    }

    const name =
      typeof exception.name === 'string' ? exception.name : '';
    const code =
      typeof exception.code === 'string' ? exception.code : '';
    const message =
      typeof exception.message === 'string' ? exception.message : '';

    if (
      name === 'KafkaPublishError' ||
      name.startsWith('KafkaJS') ||
      name.startsWith('Kafka') ||
      code.startsWith('KAFKA_') ||
      KAFKA_NETWORK_CODES.has(code) ||
      /kafka|broker.*(unavailable|timeout|refused)/i.test(message)
    ) {
      return true;
    }

    const cause = exception.cause;
    if (cause !== undefined && cause !== exception) {
      return this.isKafkaFailure(cause, depth + 1);
    }

    return false;
  }

  private validationBody(
    error: ValidationFailure,
    path: string,
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      code:
        typeof error.code === 'string'
          ? error.code
          : 'INVALID_ORDER_EVENT',
      message:
        typeof error.message === 'string' && error.message.length > 0
          ? error.message
          : 'The order event is invalid.',
      timestamp: new Date().toISOString(),
      path,
    };

    if (typeof error.field === 'string') {
      body.field = error.field;
    }

    return body;
  }

  private kafkaUnavailableBody(path: string): Record<string, unknown> {
    return {
      statusCode: HttpStatus.SERVICE_UNAVAILABLE,
      error: 'Service Unavailable',
      code: 'KAFKA_UNAVAILABLE',
      message:
        'Event streaming is temporarily unavailable. Please retry later.',
      timestamp: new Date().toISOString(),
      path,
    };
  }

  private handleHttpException(
    exception: HttpException,
    response: Response,
    path: string,
  ): void {
    const status = exception.getStatus();
    const payload = exception.getResponse();

    if (status >= 500) {
      this.logger.error(
        `HTTP ${status} while processing ${path}: ${exception.message}`,
        exception.stack,
      );

      response.status(status).json({
        statusCode: status,
        error: httpErrorName(status),
        message:
          status === HttpStatus.SERVICE_UNAVAILABLE
            ? 'The service is temporarily unavailable. Please retry later.'
            : 'An unexpected error occurred.',
        timestamp: new Date().toISOString(),
        path,
      });
      return;
    }

    response
      .status(status)
      .json(this.httpClientErrorBody(status, payload, path));
  }

  private httpClientErrorBody(
    status: number,
    payload: unknown,
    path: string,
  ): Record<string, unknown> {
    if (typeof payload === 'string') {
      return {
        statusCode: status,
        error: httpErrorName(status),
        message: payload,
        timestamp: new Date().toISOString(),
        path,
      };
    }

    if (isRecord(payload)) {
      const safePayload: UnknownRecord = {};

      for (const [key, value] of Object.entries(payload)) {
        if (!SENSITIVE_RESPONSE_KEYS.has(key)) {
          safePayload[key] = value;
        }
      }

      return {
        ...safePayload,
        statusCode: status,
        error:
          typeof safePayload.error === 'string'
            ? safePayload.error
            : httpErrorName(status),
        message:
          normalizeMessage(safePayload.message) ?? httpErrorName(status),
        timestamp: new Date().toISOString(),
        path,
      };
    }

    return {
      statusCode: status,
      error: httpErrorName(status),
      message: httpErrorName(status),
      timestamp: new Date().toISOString(),
      path,
    };
  }
}

export {
  HttpErrorFilter as AllExceptionsFilter,
  HttpErrorFilter as GlobalExceptionFilter,
  HttpErrorFilter as GlobalHttpExceptionFilter,
};

// === ARCHIVO: api/src/interfaces/http/server-event-sink.port.ts ===
import type { OrderState } from '../../domain/order-state';

/**
 * Sesión de eventos de servidor ya abierta.
 *
 * El controlador solo necesita enviar estados y cerrar la sesión: las
 * cabeceras, el heartbeat y el formato de los mensajes viven en el adaptador.
 */
export interface ServerEventSink {
  /**
   * Entrega una proyección al cliente conectado. Las llamadas posteriores al
   * cierre se ignoran para no escribir sobre una respuesta ya finalizada.
   */
  send(state: OrderState): void;

  /**
   * Cierra la sesión de forma idempotente y libera el heartbeat y los
   * listeners asociados a la conexión.
   */
  close(): void;

  readonly closed: boolean;
}

/**
 * Canal de transporte mínimo que requiere una sesión SSE.
 *
 * El puerto no conoce Request ni Response: el adaptador HTTP traduce esos
 * objetos concretos a este contrato para que el controlador no quede acoplado
 * a Express.
 */
export interface ServerEventChannel {
  /**
   * Inicia la respuesta con las cabeceras que indica el adaptador SSE.
   */
  start(headers: Readonly<Record<string, string>>): void;

  /**
   * Escribe un fragmento ya formateado en el canal.
   */
  write(chunk: string): void;

  /**
   * Finaliza la respuesta de forma segura e idempotente.
   */
  end(): void;

  /**
   * Registra un listener de desconexión y devuelve la función para retirarlo.
   */
  onClose(listener: () => void): () => void;
}

/**
 * Puerto de salida para abrir sesiones escribibles de eventos de servidor.
 */
export abstract class ServerEventSinkPort {
  abstract open(channel: ServerEventChannel): ServerEventSink;
}

export { ServerEventSinkPort as ServerEventSinkFactory };

export type ServerEventSession = ServerEventSink;
export type ServerEventTransport = ServerEventChannel;

// === ARCHIVO: api/src/interfaces/http/sse-server-event-sink.ts ===
import { Injectable, Optional } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { OrderState } from '../../domain/order-state';
import {
  ServerEventSinkPort,
  type ServerEventChannel,
  type ServerEventSink,
} from './server-event-sink.port';

export interface SseServerEventSinkOptions {
  readonly heartbeatIntervalMs?: number;
  readonly allowedOrigin?: string;
}

const DEFAULT_HEARTBEAT_INTERVAL_MS = 15_000;
const DEFAULT_ALLOWED_ORIGIN = 'http://localhost:4200';

/**
 * Traduce Request/Response de Express al canal mínimo que consume el puerto.
 *
 * La desconexión se detecta sobre la respuesta: en Node moderno el evento
 * close del request puede dispararse apenas termina de leerse la petición GET,
 * antes de que el stream haya enviado nada.
 */
export function createHttpServerEventChannel(
  request: Request,
  response: Response,
): ServerEventChannel {
  const closeListeners = new Set<() => void>();
  let started = false;
  let ended = false;
  let closeNotified = false;

  const detachTransportListeners = (): void => {
    request.off('aborted', notifyClose);
    response.off('close', notifyClose);
  };

  const notifyClose = (): void => {
    if (closeNotified) {
      return;
    }

    closeNotified = true;
    detachTransportListeners();

    for (const listener of [...closeListeners]) {
      try {
        listener();
      } catch {
        // Un listener defectuoso no debe impedir la limpieza de los demás.
      }
    }

    closeListeners.clear();
  };

  request.on('aborted', notifyClose);
  response.on('close', notifyClose);

  return {
    start(headers: Readonly<Record<string, string>>): void {
      if (started || ended || response.destroyed) {
        return;
      }

      started = true;
      response.writeHead(200, { ...headers });
      response.flushHeaders?.();
    },

    write(chunk: string): void {
      if (ended || response.writableEnded || response.destroyed) {
        return;
      }

      response.write(chunk);
    },

    end(): void {
      if (ended) {
        return;
      }

      ended = true;

      if (!response.writableEnded && !response.destroyed) {
        response.end();
      }

      notifyClose();
    },

    onClose(listener: () => void): () => void {
      if (closeNotified) {
        listener();
        return () => undefined;
      }

      closeListeners.add(listener);
      return () => {
        closeListeners.delete(listener);
      };
    },
  };
}

function resolveHeartbeatInterval(value?: number): number {
  const configured =
    value ?? Number(process.env.SSE_HEARTBEAT_MS ?? Number.NaN);

  if (
    typeof configured !== 'number' ||
    !Number.isFinite(configured) ||
    configured <= 0
  ) {
    return DEFAULT_HEARTBEAT_INTERVAL_MS;
  }

  return configured;
}

function resolveAllowedOrigin(value?: string): string {
  const candidate = (
    value ??
    process.env.CORS_ORIGIN ??
    DEFAULT_ALLOWED_ORIGIN
  ).trim();

  return candidate.length > 0 ? candidate : DEFAULT_ALLOWED_ORIGIN;
}

function formatStateAsSseData(state: OrderState): string {
  const payload = {
    eventId: state.eventId,
    orderId: state.orderId,
    status: state.status,
    occurredAt: state.occurredAt,
  };

  return `data: ${JSON.stringify(payload)}\n\n`;
}

/**
 * Adaptador SSE sobre HTTP: escribe cabeceras text/event-stream, mensajes
 * data JSON, heartbeat periódico y limpia la conexión al cerrar.
 */
@Injectable()
export class SseServerEventSink extends ServerEventSinkPort {
  private readonly heartbeatIntervalMs: number;
  private readonly allowedOrigin: string;

  constructor(@Optional() options?: SseServerEventSinkOptions) {
    super();
    this.heartbeatIntervalMs = resolveHeartbeatInterval(
      options?.heartbeatIntervalMs,
    );
    this.allowedOrigin = resolveAllowedOrigin(options?.allowedOrigin);
  }

  open(channel: ServerEventChannel): ServerEventSink {
    let closed = false;
    let heartbeat: NodeJS.Timeout | null = null;
    let detachCloseListener: (() => void) | null = null;

    const stopHeartbeat = (): void => {
      if (heartbeat) {
        clearInterval(heartbeat);
        heartbeat = null;
      }
    };

    const cleanup = (): void => {
      if (closed) {
        return;
      }

      closed = true;
      stopHeartbeat();

      if (detachCloseListener) {
        const detach = detachCloseListener;
        detachCloseListener = null;
        detach();
      }

      channel.end();
    };

    channel.start({
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': this.allowedOrigin,
      Vary: 'Origin',
    });

    detachCloseListener = channel.onClose(cleanup);

    heartbeat = setInterval(() => {
      if (closed) {
        return;
      }

      channel.write(': heartbeat\n\n');
    }, this.heartbeatIntervalMs);

    heartbeat.unref?.();

    return {
      get closed(): boolean {
        return closed;
      },

      send(state: OrderState): void {
        if (closed) {
          return;
        }

        channel.write(formatStateAsSseData(state));
      },

      close(): void {
        cleanup();
      },
    };
  }
}

export { SseServerEventSink as HttpServerEventSink };
export { createHttpServerEventChannel as createSseHttpChannel };

// === ARCHIVO: api/src/interfaces/http/order-events.controller.ts ===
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

// === ARCHIVO: api/src/main.ts ===
import 'reflect-metadata';

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { loadKafkaSettings as loadOrdersKafkaSettings } from './infrastructure/kafka/kafka-settings';
import { HttpErrorFilter } from './interfaces/http/http-error.filter';

const DEFAULT_CORS_ORIGIN = 'http://localhost:4200';

function resolveCorsOrigins(): string[] {
  const configuredOrigins =
    process.env.CORS_ORIGINS ?? process.env.CORS_ORIGIN;

  if (!configuredOrigins) {
    return [DEFAULT_CORS_ORIGIN];
  }

  const origins = configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? origins : [DEFAULT_CORS_ORIGIN];
}

async function bootstrap(): Promise<void> {
  const settings = loadOrdersKafkaSettings(process.env);
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: resolveCorsOrigins(),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Last-Event-ID'],
    credentials: false,
  });

  // El filtro se resuelve desde el módulo para conservar una única instancia
  // durante todo el ciclo de vida de la aplicación.
  app.useGlobalFilters(app.get(HttpErrorFilter));
  app.enableShutdownHooks();

  await app.listen(settings.port, '0.0.0.0');

  new Logger('Bootstrap').log(
    `Orders realtime API listening on port ${settings.port}`,
  );
}

void bootstrap().catch((error: unknown) => {
  const details =
    error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);

  new Logger('Bootstrap').error(
    `Orders realtime API failed to start: ${details}`,
  );
  process.exit(1);
});

// === ARCHIVO: api/src/app.module.ts ===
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

// === ARCHIVO: api/src/application/order-event-publisher.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import { OrderEventValidationError } from '../domain/order-event.errors';
import type { OrderEvent, OrderEventInput } from '../domain/order-event';
import { OrderEventSink } from './ports/order-event-sink.port';
import { OrderPublishingPort } from './ports/order-publishing.port';

const ORDER_STATUSES: readonly OrderEvent['status'][] = [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const ISO_UTC_DATE_TIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

/**
 * Caso de uso de publicación. Valida el evento y delega la publicación
 * en el puerto de salida; la confirmación del broker viaja de vuelta al
 * llamador sin ser simulada aquí.
 */
@Injectable()
export class OrderEventPublisher extends OrderPublishingPort {
  constructor(
    @Inject(OrderEventSink)
    private readonly orderEventSink: OrderEventSink,
  ) {
    super();
  }

  async publish(input: OrderEventInput): Promise<OrderEvent> {
    throw new Error('TODO(reto): publish');
  }

  private toValidatedEvent(input: OrderEventInput): OrderEvent {
    if (
      typeof input !== 'object' ||
      input === null ||
      Array.isArray(input)
    ) {
      this.fail('El evento de orden debe ser un objeto válido.');
    }

    const candidate = input as unknown as Record<string, unknown>;

    return Object.freeze({
      eventId: this.requireText(candidate.eventId, 'eventId'),
      orderId: this.requireText(candidate.orderId, 'orderId'),
      status: this.requireStatus(candidate.status),
      occurredAt: this.requireOccurredAt(candidate.occurredAt),
    });
  }

  private requireText(
    value: unknown,
    field: 'eventId' | 'orderId',
  ): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      this.fail(
        `El campo ${field} del evento es obligatorio y no puede estar vacío.`,
      );
    }

    return value;
  }

  private requireStatus(value: unknown): OrderEvent['status'] {
    if (
      typeof value !== 'string' ||
      !(ORDER_STATUSES as readonly string[]).includes(value)
    ) {
      this.fail(
        'El estado del evento no pertenece al ciclo de vida de una orden.',
      );
    }

    return value as OrderEvent['status'];
  }

  private requireOccurredAt(value: unknown): string {
    if (typeof value !== 'string' || !ISO_UTC_DATE_TIME.test(value)) {
      this.fail('La fecha occurredAt debe usar formato ISO-8601 UTC.');
    }

    const timestamp = Date.parse(value);

    if (!Number.isFinite(timestamp)) {
      this.fail('La fecha occurredAt no representa un instante válido.');
    }

    const canonicalPrefix = new Date(timestamp).toISOString().slice(0, 19);

    if (canonicalPrefix !== value.slice(0, 19)) {
      this.fail('La fecha occurredAt contiene una fecha u hora inexistente.');
    }

    return value;
  }

  private fail(message: string): never {
    throw new OrderEventValidationError(message);
  }
}

// === ARCHIVO: api/src/application/order-event-feed.ts ===
import {
  OrderEventFeedPort,
  type OrderEventFeedObserver,
  type OrderEventFeedSnapshot,
  type OrderEventFeedSubscription,
} from './ports/order-event-feed.port';
import { OrderEventHandler } from './ports/order-event-handler.port';
import type { OrderEvent } from '../domain/order-event';
import {
  type OrderState,
  projectOrderState,
  shouldReplaceOrderState,
} from '../domain/order-state';

/**
 * Proyección en memoria del último estado conocido de cada orden.
 *
 * Implementa el puerto de consulta del feed y, además, el contrato de entrada
 * de eventos (handle, handleEvent, handleAll): el consumidor entrega aquí los
 * eventos válidos y los adaptadores SSE consultan la instantánea o se suscriben.
 */
export class OrderEventFeed
  extends OrderEventFeedPort
  implements OrderEventHandler
{
  private readonly statesByOrderId = new Map<string, OrderState>();
  private readonly observers = new Map<number, OrderEventFeedObserver>();
  private nextObserverId = 0;

  snapshot(): OrderEventFeedSnapshot {
    return Object.freeze(Array.from(this.statesByOrderId.values()));
  }

  subscribe(
    observer: OrderEventFeedObserver,
  ): OrderEventFeedSubscription {
    if (typeof observer !== 'function') {
      throw new TypeError(
        'El observador del feed de órdenes debe ser una función.',
      );
    }

    const observerId = this.nextObserverId;
    this.nextObserverId += 1;
    this.observers.set(observerId, observer);

    let active = true;

    return () => {
      if (!active) {
        return;
      }

      active = false;
      this.observers.delete(observerId);
    };
  }

  handle(event: OrderEvent): void {
    const candidate = projectOrderState(event);
    const current = this.statesByOrderId.get(candidate.orderId);

    if (!shouldReplaceOrderState(current, candidate)) {
      return;
    }

    this.statesByOrderId.set(candidate.orderId, candidate);
    this.broadcast(candidate);
  }

  handleEvent(event: OrderEvent): void {
    this.handle(event);
  }

  async handleAll(events: readonly OrderEvent[]): Promise<void> {
    for (const event of events) {
      this.handle(event);
    }
  }

  private broadcast(state: OrderState): void {
    const registeredObservers = Array.from(this.observers.entries());

    for (const [observerId, observer] of registeredObservers) {
      if (!this.observers.has(observerId)) {
        continue;
      }

      this.notifySafely(observer, state);
    }
  }

  private notifySafely(
    observer: OrderEventFeedObserver,
    state: OrderState,
  ): void {
    try {
      const result: unknown = observer(state);

      if (this.isThenable(result)) {
        void Promise.resolve(result).catch(() => undefined);
      }
    } catch {
      // Un observador defectuoso no puede interrumpir la proyección
      // ni impedir que los demás reciban el estado.
    }
  }

  private isThenable(value: unknown): value is PromiseLike<unknown> {
    if (
      (typeof value !== 'object' || value === null) &&
      typeof value !== 'function'
    ) {
      return false;
    }

    return (
      typeof (value as { then?: unknown }).then === 'function'
    );
  }
}

export { OrderEventFeed as InMemoryOrderEventFeed };
export type OrderEventFeedService = OrderEventFeed;
export default OrderEventFeed;

// === ARCHIVO: client/src/app/app.component.ts ===
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <main class="app-shell">
      <header class="app-header">
        <h1>{{ title }}</h1>
      </header>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }

      .app-shell {
        min-height: 100vh;
        margin: 0;
        background: #f5f7fb;
        color: #172033;
        font-family: Arial, Helvetica, sans-serif;
      }

      .app-header {
        padding: 1.5rem 2rem;
        background: #ffffff;
        border-bottom: 1px solid #dfe4ec;
      }

      h1 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly title = 'Orders Live';
}

// === ARCHIVO: client/package.json ===
{
  "name": "reto-angular",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "build": "ng build",
    "test": "jest"
  },
  "dependencies": {
    "@angular/animations": "19.2.25",
    "@angular/common": "19.2.25",
    "@angular/compiler": "19.2.25",
    "@angular/core": "19.2.25",
    "@angular/forms": "19.2.25",
    "@angular/platform-browser": "19.2.25",
    "@angular/platform-browser-dynamic": "19.2.25",
    "@angular/router": "19.2.25",
    "@types/jest": "30.0.0",
    "jest": "29.7.0",
    "rxjs": "7.8.2",
    "tslib": "2.9.1",
    "zone.js": "0.15.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "19.2.27",
    "@angular/cli": "19.2.27",
    "@angular/compiler-cli": "19.2.25",
    "typescript": "5.7.3"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "analytics": false
  },
  "newProjectRoot": "projects",
  "projects": {
    "reto": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/reto",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "16kB",
                  "maximumError": "32kB"
                }
              ],
              "outputHashing": "all"
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "strictPropertyInitialization": false,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts"
  ],
  "exclude": [
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reto</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>

// === ARCHIVO: client/src/styles.css ===
/* estilos globales */

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

// === ARCHIVO: client/src/app/app.config.ts ===
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(), provideRouter([])],
};

// === ARCHIVO: client/src/app/core/models/order-event.model.ts ===
/**
 * Estados posibles del ciclo de vida de una orden en el stream en vivo.
 */
export type OrderStatus =
  | 'CREATED'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

/** Catálogo cerrado de estados válidos para un evento de orden. */
export const ORDER_STATUSES: readonly OrderStatus[] = [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

/** Estados a partir de los cuales la orden ya no admite transiciones. */
export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = ['DELIVERED', 'CANCELLED'];

/**
 * Evento de pedido recibido desde el stream SSE del backend.
 * `occurredAt` viaja como fecha ISO-8601 en UTC.
 */
export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

/** Type guard de estados: descarta valores que no pertenecen al catálogo. */
export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

/** Indica si la orden alcanzó un estado terminal. */
export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return (TERMINAL_ORDER_STATUSES as readonly string[]).includes(status);
}

/**
 * Valida un payload desconocido antes de construir un OrderEvent.
 * El adaptador SSE usa esta guarda: un payload inválido nunca modifica el store.
 */
export function isOrderEvent(value: unknown): value is OrderEvent {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['eventId'] === 'string' &&
    candidate['eventId'].length > 0 &&
    typeof candidate['orderId'] === 'string' &&
    candidate['orderId'].length > 0 &&
    isOrderStatus(candidate['status']) &&
    typeof candidate['occurredAt'] === 'string' &&
    !Number.isNaN(Date.parse(candidate['occurredAt']))
  );
}

// === ARCHIVO: client/src/app/core/models/orders-live-state.model.ts ===
import { OrderEvent } from './order-event.model';

/** Situación de la conexión con el stream de eventos. */
export type OrdersConnectionState = 'idle' | 'connecting' | 'open' | 'error';

/** Clasificación del fallo para decidir cómo presentarlo y si admite reintento. */
export type OrdersLiveErrorKind = 'connection' | 'payload' | 'unknown';

/**
 * Fallo conservado por el store. Los datos válidos previos se mantienen:
 * un error de conexión nunca limpia las órdenes ya proyectadas.
 */
export interface OrdersLiveError {
  readonly kind: OrdersLiveErrorKind;
  readonly message: string;
  readonly occurredAt: string;
  readonly retryable: boolean;
}

/**
 * Estado interno de los pedidos en vivo. Las proyecciones se indexan por
 * `orderId` y solo se reemplazan por eventos más recientes.
 */
export interface OrdersLiveState {
  readonly ordersById: Readonly<Record<string, OrderEvent>>;
  readonly connectionState: OrdersConnectionState;
  readonly lastError: OrdersLiveError | null;
  readonly lastEventId: string | null;
  readonly lastEventAt: string | null;
  readonly hasReceivedOrders: boolean;
}

/** Estado inicial antes de abrir la conexión con el backend. */
export function createInitialOrdersLiveState(): OrdersLiveState {
  return {
    ordersById: {},
    connectionState: 'idle',
    lastError: null,
    lastEventId: null,
    lastEventAt: null,
    hasReceivedOrders: false,
  };
}

/**
 * Proyección ordenada de las órdenes conocidas, de la más reciente a la más
 * antigua según `occurredAt`. Ante empate se desempata por `orderId`.
 */
export function selectOrdersByRecency(state: OrdersLiveState): readonly OrderEvent[] {
  return Object.values(state.ordersById).sort((left, right) => {
    const byDate = Date.parse(right.occurredAt) - Date.parse(left.occurredAt);
    return byDate !== 0 ? byDate : left.orderId.localeCompare(right.orderId);
  });
}

// === ARCHIVO: client/src/app/core/models/orders-live-view-model.model.ts ===
import { isTerminalOrderStatus, OrderEvent, OrderStatus } from './order-event.model';
import { OrdersConnectionState } from './orders-live-state.model';

/** Etiquetas textuales de estado para presentación accesible. */
export const ORDER_STATUS_LABELS: Readonly<Record<OrderStatus, string>> = {
  CREATED: 'Creada',
  CONFIRMED: 'Confirmada',
  PREPARING: 'En preparación',
  OUT_FOR_DELIVERY: 'En reparto',
  DELIVERED: 'Entregada',
  CANCELLED: 'Cancelada',
};

/** Etiquetas textuales de la situación de la conexión. */
export const ORDERS_CONNECTION_LABELS: Readonly<Record<OrdersConnectionState, string>> = {
  idle: 'Sin conexión',
  connecting: 'Conectando con el stream de órdenes',
  open: 'Recibiendo órdenes en tiempo real',
  error: 'Conexión interrumpida',
};

/** Fila de presentación de una orden dentro del tablero en vivo. */
export interface OrderLiveItemView {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: OrderStatus;
  readonly statusLabel: string;
  readonly occurredAt: string;
  readonly isTerminal: boolean;
}

/**
 * Modelo de vista consumido por la página de pedidos en vivo.
 * Permite mostrar a la vez el error de conexión y los últimos datos válidos.
 */
export interface OrdersLiveViewModel {
  readonly orders: readonly OrderLiveItemView[];
  readonly connectionState: OrdersConnectionState;
  readonly connectionLabel: string;
  readonly errorMessage: string | null;
  readonly hasConnectionError: boolean;
  readonly isEmpty: boolean;
  readonly lastUpdatedAt: string | null;
}

/** Proyecta un evento de dominio a su representación visual. */
export function toOrderLiveItemView(event: OrderEvent): OrderLiveItemView {
  return {
    orderId: event.orderId,
    eventId: event.eventId,
    status: event.status,
    statusLabel: ORDER_STATUS_LABELS[event.status],
    occurredAt: event.occurredAt,
    isTerminal: isTerminalOrderStatus(event.status),
  };
}

// === ARCHIVO: client/src/app/core/models/stream-endpoint-config.model.ts ===
/**
 * Configuración inmutable del endpoint SSE del que se consumen los eventos.
 * El núcleo solo conoce esta descripción; la apertura real de la conexión
 * vive en el adaptador de infraestructura del navegador.
 */
export interface StreamEndpointConfig {
  /** URL absoluta del stream de eventos de órdenes. */
  readonly url: string;
  /** Indica si la conexión debe enviar credenciales del navegador. */
  readonly withCredentials: boolean;
}

/** Endpoint SSE expuesto por el API del reto. */
export const DEFAULT_ORDER_EVENTS_STREAM_CONFIG: StreamEndpointConfig = {
  url: 'http://localhost:3000/orders/events/stream',
  withCredentials: false,
};

/**
 * Verifica que un valor desconocido cumple el contrato de configuración.
 * Evita abrir conexiones contra URLs vacías o con protocolos no soportados.
 */
export function isStreamEndpointConfig(value: unknown): value is StreamEndpointConfig {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  if (typeof candidate['url'] !== 'string' || candidate['url'].length === 0) {
    return false;
  }
  let parsed: URL;
  try {
    parsed = new URL(candidate['url']);
  } catch {
    return false;
  }
  const isHttp = parsed.protocol === 'http:' || parsed.protocol === 'https:';
  return isHttp && typeof candidate['withCredentials'] === 'boolean';
}

// === ARCHIVO: client/src/app/core/ports/order-events-gateway.port.ts ===
import { OrderEvent } from '../models/order-event.model';
import { OrdersLiveError } from '../models/orders-live-state.model';

/** Callbacks con los que el gateway entrega el ciclo de vida de la conexión. */
export interface OrderEventsStreamHandlers {
  /** Notifica que la conexión quedó abierta y lista para recibir eventos. */
  readonly onOpen: () => void;
  /** Entrega un evento ya validado; nunca recibe payloads crudos. */
  readonly onEvent: (event: OrderEvent) => void;
  /** Notifica un fallo de conexión o de interpretación del mensaje. */
  readonly onError: (error: OrdersLiveError) => void;
}

/**
 * Puerto de salida para obtener eventos de pedidos en tiempo real.
 * La implementación concreta vive en infraestructura y es la única que
 * conoce el mecanismo de transporte del navegador.
 *
 * `connect` abre la suscripción una sola vez y devuelve la función de
 * limpieza que debe invocarse al destruir la página para cerrar la conexión.
 */
export abstract class OrderEventsGateway {
  abstract connect(handlers: OrderEventsStreamHandlers): () => void;
}

// === ARCHIVO: client/src/app/core/ports/orders-live-store.port.ts ===
import { Signal } from '@angular/core';
import { OrderEvent } from '../models/order-event.model';
import { OrdersLiveError, OrdersLiveState } from '../models/orders-live-state.model';
import { OrdersLiveViewModel } from '../models/orders-live-view-model.model';

/**
 * Puerto de salida para consultar y actualizar los pedidos en vivo.
 * Se expone como clase abstracta para usarlo como token de inyección
 * de dependencias en los providers locales de la página.
 *
 * Las lecturas son Signals de solo lectura; las escrituras son comandos
 * explícitos que preservan la invariante de orden temporal por `orderId`.
 */
export abstract class OrdersLiveStorePort {
  /** Estado interno completo para consumidores que necesiten trazabilidad. */
  abstract readonly state: Signal<OrdersLiveState>;

  /** Modelo de vista listo para renderizar, con error y datos coexistentes. */
  abstract readonly viewModel: Signal<OrdersLiveViewModel>;

  /** Aplica un evento válido; ignora eventos con `occurredAt` anterior. */
  abstract applyEvent(event: OrderEvent): void;

  /** Aplica un lote preservando el orden temporal de cada orden. */
  abstract applyEvents(events: readonly OrderEvent[]): void;

  /** Marca el inicio de la apertura de la conexión. */
  abstract markConnecting(): void;

  /** Marca la conexión como abierta y limpia el último error transitorio. */
  abstract markConnected(): void;

  /** Registra un fallo conservando el último arreglo válido de órdenes. */
  abstract reportError(error: OrdersLiveError): void;

  /** Consulta puntual de la proyección vigente de una orden. */
  abstract getOrder(orderId: string): OrderEvent | undefined;

  /** Restablece el estado inicial; se usa al destruir la vista. */
  abstract reset(): void;
}

// === ARCHIVO: client/src/app/core/orders-live.store.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable, Signal, computed, signal } from '@angular/core';
import { OrderEvent, isOrderEvent } from './models/order-event.model';
import {
  OrdersLiveError,
  OrdersLiveState,
  createInitialOrdersLiveState,
  selectOrdersByRecency,
} from './models/orders-live-state.model';
import {
  ORDERS_CONNECTION_LABELS,
  OrdersLiveViewModel,
  toOrderLiveItemView,
} from './models/orders-live-view-model.model';
import { OrderEventsGateway } from './ports/order-events-gateway.port';
import { OrdersLiveStorePort } from './ports/orders-live-store.port';

@Injectable()
export class OrdersLiveStore extends OrdersLiveStorePort {
  private readonly writableState = signal<OrdersLiveState>(createInitialOrdersLiveState());
  private gatewayCleanup: (() => void) | null = null;
  private connectionVersion = 0;

  readonly state: Signal<OrdersLiveState> = this.writableState.asReadonly();
  readonly viewModel: Signal<OrdersLiveViewModel> = computed(() =>
    this.buildViewModel(this.writableState()),
  );

  constructor(private readonly orderEventsGateway: OrderEventsGateway) {
    super();
  }

  connect(): void {
    throw new Error('TODO(reto): connect');
  }

  disconnect(): void {
    throw new Error('TODO(reto): disconnect');
  }

  applyEvent(event: OrderEvent): void {
    throw new Error('TODO(reto): applyEvent');
  }

  applyEvents(events: readonly OrderEvent[]): void {
    throw new Error('TODO(reto): applyEvents');
  }

  markConnecting(): void {
    throw new Error('TODO(reto): markConnecting');
  }

  markConnected(): void {
    throw new Error('TODO(reto): markConnected');
  }

  reportError(error: OrdersLiveError): void {
    throw new Error('TODO(reto): reportError');
  }

  getOrder(orderId: string): OrderEvent | undefined {
    throw new Error('TODO(reto): getOrder');
  }

  reset(): void {
    throw new Error('TODO(reto): reset');
  }

  private isNewerOrEqual(incoming: OrderEvent, current: OrderEvent): boolean {
    throw new Error('TODO(reto): isNewerOrEqual');
  }

  private buildViewModel(state: OrdersLiveState): OrdersLiveViewModel {
    throw new Error('TODO(reto): buildViewModel');
  }
}

// === ARCHIVO: client/src/app/infrastructure/sse-order-events.client.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@angular/core';
import { OrderEvent } from '../core/models/order-event.model';
import { OrdersLiveError } from '../core/models/orders-live-state.model';
import {
  DEFAULT_ORDER_EVENTS_STREAM_CONFIG,
  StreamEndpointConfig,
} from '../core/models/stream-endpoint-config.model';
import {
  OrderEventsGateway,
  OrderEventsStreamHandlers,
} from '../core/ports/order-events-gateway.port';
import { EventSourceClient } from './event-source-client.port';

export type OrderEventGatewayHandlers = OrderEventsStreamHandlers;

export class LiveConnectionError extends Error implements OrdersLiveError {
  readonly kind = 'connection' as const;
  readonly retryable = true;
  readonly occurredAt: string;

  constructor(
    message = 'No fue posible mantener la conexión con el stream de órdenes.',
    occurredAt = new Date().toISOString(),
  ) {
    super(message);
    this.name = 'LiveConnectionError';
    this.occurredAt = occurredAt;
    Object.setPrototypeOf(this, LiveConnectionError.prototype);
  }
}

interface TransportCallbacks {
  readonly onOpen: () => void;
  readonly onEvent: (event: OrderEvent) => void;
  readonly onError: (error: OrdersLiveError) => void;
}

interface TransportOpenResult {
  readonly value: unknown;
  readonly callbackDriven: boolean;
}

interface TransportInvocation {
  readonly args: readonly unknown[];
  readonly callbackDriven: boolean;
}

interface ResolvedArgument {
  readonly value: unknown;
  readonly deliversCallback: boolean;
}

type CleanupFunction = () => void;

@Injectable()
export class SseOrderEventsClient extends OrderEventsGateway {
  readonly endpoint: StreamEndpointConfig = DEFAULT_ORDER_EVENTS_STREAM_CONFIG;

  constructor(private readonly eventSourceClient: EventSourceClient) {
    super();
  }

  override connect(handlers: OrderEventGatewayHandlers): () => void {
    throw new Error('TODO(reto): connect');
  }

  private openTransport(callbacks: TransportCallbacks): TransportOpenResult {
    throw new Error('TODO(reto): openTransport');
  }

  private resolveTransportMethod(client: Record<string, unknown>): string | null {
    throw new Error('TODO(reto): resolveTransportMethod');
  }

  private resolveInvocation(
    method: (...args: unknown[]) => unknown,
    callbacks: TransportCallbacks,
  ): TransportInvocation {
    throw new Error('TODO(reto): resolveInvocation');
  }

  private readParameterNames(method: (...args: unknown[]) => unknown): string[] {
    throw new Error('TODO(reto): readParameterNames');
  }

  private resolveArgument(
    parameterName: string,
    index: number,
    total: number,
    handlerFacade: Record<string, unknown>,
    callbacks: TransportCallbacks,
  ): ResolvedArgument {
    throw new Error('TODO(reto): resolveArgument');
  }

  private resolvePositionalArgument(
    index: number,
    total: number,
    handlerFacade: Record<string, unknown>,
  ): ResolvedArgument {
    throw new Error('TODO(reto): resolvePositionalArgument');
  }

  private createHandlerFacade(callbacks: TransportCallbacks): Record<string, unknown> {
    throw new Error('TODO(reto): createHandlerFacade');
  }

  private attachReturnedSource(value: unknown, callbacks: TransportCallbacks): void {
    throw new Error('TODO(reto): attachReturnedSource');
  }

  private resolveTransportCleanup(value: unknown): CleanupFunction | null {
    throw new Error('TODO(reto): resolveTransportCleanup');
  }

  private toCleanup(value: unknown): CleanupFunction | null {
    throw new Error('TODO(reto): toCleanup');
  }

  private receivePayload(payload: unknown, callbacks: TransportCallbacks): void {
    throw new Error('TODO(reto): receivePayload');
  }

  private unwrapPayload(payload: unknown): unknown {
    throw new Error('TODO(reto): unwrapPayload');
  }

  private emitParsedEvent(candidate: unknown, callbacks: TransportCallbacks): void {
    throw new Error('TODO(reto): emitParsedEvent');
  }

  private reportTransportError(callbacks: TransportCallbacks, cause: unknown): void {
    throw new Error('TODO(reto): reportTransportError');
  }

  private isOrdersLiveError(value: unknown): value is OrdersLiveError {
    throw new Error('TODO(reto): isOrdersLiveError');
  }

  private createProtocolError(): OrdersLiveError {
    throw new Error('TODO(reto): createProtocolError');
  }
}

// === ARCHIVO: client/src/app/infrastructure/orders-live-store.adapter.ts ===
import { Injectable, Signal } from '@angular/core';
import { OrderEvent } from '../core/models/order-event.model';
import { OrdersLiveError, OrdersLiveState } from '../core/models/orders-live-state.model';
import { OrdersLiveViewModel } from '../core/models/orders-live-view-model.model';
import { OrdersLiveStore } from '../core/orders-live.store';

/**
 * Adaptador de infraestructura que presenta el store de aplicación al resto de la
 * capa de infraestructura. No posee lógica propia: las transiciones de estado, la
 * conexión y la aplicación de eventos pertenecen a OrdersLiveStore (núcleo) y al
 * cliente SSE (adaptador de salida). Este archivo solo reenvía las operaciones.
 *
 * Las Signals se reexponen tal cual: los consumidores reciben las actualizaciones
 * reactivas del store sin conocer su implementación.
 */
@Injectable()
export class OrdersLiveStoreAdapter {
  readonly state: Signal<OrdersLiveState>;
  readonly viewModel: Signal<OrdersLiveViewModel>;

  constructor(private readonly store: OrdersLiveStore) {
    this.state = this.store.state;
    this.viewModel = this.store.viewModel;
  }

  /** Aplica un lote de eventos delegando la validación de orden al store. */
  applyEvents(events: readonly OrderEvent[]): void {
    this.store.applyEvents(events);
  }

  /** Marca el estado del store como conectando, antes de recibir el primer mensaje. */
  markConnecting(): void {
    this.store.markConnecting();
  }

  /** Marca el estado del store como conectado y con el stream abierto. */
  markConnected(): void {
    this.store.markConnected();
  }

  /** Registra un error de conservando el último arreglo válido de órdenes. */
  reportError(error: OrdersLiveError): void {
    this.store.reportError(error);
  }

  /** Devuelve la última proyección conocida de una orden, si existe. */
  getOrder(orderId: string): OrderEvent | undefined {
    return this.store.getOrder(orderId);
  }

  /** Restablece el store a su estado inicial sin órdenes proyectadas. */
  reset(): void {
    this.store.reset();
  }
}

// === ARCHIVO: client/src/app/infrastructure/event-source-client.port.ts ===
/**
 * Callbacks con los que el adaptador de transporte entrega la apertura,
 * los mensajes crudos y los fallos notificados por el navegador.
 */
export interface EventSourceClientHandlers {
  readonly onOpen: () => void;
  readonly onMessage: (payload: unknown) => void;
  readonly onError: (error: unknown) => void;
}

/**
 * Puerto de infraestructura para consumir un stream SSE sin acoplar el
 * núcleo a la API EventSource del navegador.
 *
 * La función devuelta por `open` libera la suscripción y cierra el
 * transporte. El consumidor debe invocarla al destruir la vista.
 */
export abstract class EventSourceClient {
  abstract open(
    url: string,
    handlers: EventSourceClientHandlers,
    withCredentials?: boolean,
  ): () => void;
}

/**
 * Adaptador del navegador basado en EventSource. Es la única pieza del
 * proyecto que toca la API del navegador para el transporte SSE.
 *
 * Los mensajes se entregan sin interpretar su contenido: la deserialización
 * y la validación del evento de orden pertenecen al adaptador de aplicación.
 */
export class BrowserEventSourceClient extends EventSourceClient {
  override open(
    url: string,
    handlers: EventSourceClientHandlers,
    withCredentials = false,
  ): () => void {
    let closed = false;

    if (typeof EventSource === 'undefined') {
      handlers.onError(
        new Error('EventSource no está disponible en este entorno de ejecución.'),
      );
      return () => {
        closed = true;
      };
    }

    let source: EventSource;
    try {
      source = new EventSource(url, { withCredentials });
    } catch (error) {
      handlers.onError(error);
      return () => {
        closed = true;
      };
    }

    source.onopen = () => {
      if (!closed) {
        handlers.onOpen();
      }
    };

    source.onmessage = (event: MessageEvent) => {
      if (!closed) {
        handlers.onMessage(event.data);
      }
    };

    source.onerror = (event: Event) => {
      if (!closed) {
        handlers.onError(event);
      }
    };

    return () => {
      if (closed) {
        return;
      }
      closed = true;
      source.onopen = null;
      source.onmessage = null;
      source.onerror = null;
      source.close();
    };
  }
}

// === ARCHIVO: client/src/app/infrastructure/order-events-gateway.adapter.ts ===
import { Injectable } from '@angular/core';

import { OrderEventsStreamHandlers } from '../core/ports/order-events-gateway.port';
import { SseOrderEventsClient } from './sse-order-events.client';

/**
 * Adaptador de salida que reexpone el cliente SSE a quien necesita suscribirse
 * a los eventos de órdenes. No implementa el puerto del núcleo directamente:
 * la traducción del transporte, la validación de payloads y el manejo de
 * errores permanecen en SseOrderEventsClient.
 *
 * Su única responsabilidad propia es validar que los handlers estén completos
 * y garantizar que la función de liberación sea idempotente.
 */
@Injectable()
export class OrderEventsGatewayAdapter {
  constructor(private readonly sseOrderEventsClient: SseOrderEventsClient) {}

  /** Suscribe los handlers al stream de órdenes y devuelve la liberación. */
  subscribe(handlers: OrderEventsStreamHandlers): () => void {
    this.assertHandlers(handlers);

    const release = this.sseOrderEventsClient.connect(handlers);
    return this.once(release);
  }

  private assertHandlers(handlers: OrderEventsStreamHandlers): void {
    const callbacks: ReadonlyArray<keyof OrderEventsStreamHandlers> = [
      'onOpen',
      'onEvent',
      'onError',
    ];

    for (const name of callbacks) {
      if (typeof handlers[name] !== 'function') {
        throw new TypeError(`El handler "${name}" es obligatorio para suscribirse a las órdenes.`);
      }
    }
  }

  private once(release: () => void): () => void {
    let released = false;

    return (): void => {
      if (released) {
        return;
      }
      released = true;
      release();
    };
  }
}

export { OrderEventsGatewayAdapter as SseOrderEventsGatewayAdapter };

// === ARCHIVO: client/src/app/features/orders-live/orders-live.page.ts ===
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  type OnDestroy,
  type OnInit,
  type Signal,
} from '@angular/core';

import type { OrdersLiveViewModel } from '../../core/models/orders-live-view-model.model';
import { OrdersLiveStore } from '../../core/orders-live.store';

@Component({
  selector: 'app-orders-live-page',
  standalone: true,
  imports: [],
  template: `
    <main class="orders-live-page">
      <h1>Pedidos en vivo</h1>

      <!--
        TODO(reto): presenta el estado de la conexión, el último error y las
        órdenes disponibles a partir del viewModel expuesto por esta página.
      -->
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersLivePage implements OnInit, OnDestroy {
  private readonly store = inject(OrdersLiveStore);

  protected readonly viewModel: Signal<OrdersLiveViewModel> = this.store.viewModel;

  ngOnInit(): void {
    // TODO(reto): abre la conexión con el stream de órdenes una sola vez.
  }

  ngOnDestroy(): void {
    // TODO(reto): cierra la suscripción y libera los recursos de la conexión.
  }
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
