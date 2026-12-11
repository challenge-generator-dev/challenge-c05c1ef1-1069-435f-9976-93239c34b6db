# Implementación de un sistema de eventos en tiempo real con Kafka

El sistema debe publicar y consumir eventos en un topic de Kafka y mostrarlos en tiempo real en la interfaz de usuario. El objetivo es mostrar en vivo el estado de las órdenes. El sistema debe manejar la publicación y consumo de eventos de manera eficiente y en tiempo real.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 10 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y verificar que compila y arranca antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y compila ejecutando `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` en la raíz del repositorio.
- Confirma que el comando termina sin errores: el proyecto arranca y sus pruebas corren.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** El proyecto compila/arranca sin errores con `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q`.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración del entorno de Kafka

**Objetivo:** Configurar el entorno de Kafka para la publicación y consumo de eventos.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Toma infra-local como una plantilla del sistema ya disponible; no la conviertas en un entregable de práctica.
- Implementa KafkaTopicProvisioner en api para comprobar o crear el topic con la configuración solicitada.
- Haz explícitos los errores de configuración y de acceso al administrador de Kafka.
- Verifica la pieza con un doble del cliente administrador, sin exigir un broker durante la prueba unitaria.

**Entregable:** Aprovisionamiento verificable del topic desde api, utilizando el Kafka local provisto por infra-local.

<details>
<summary>Pistas de conocimiento</summary>

- Configuración de Kafka y sus topics.
- Verificación de la accesibilidad de los topics.

</details>

### Fase 2: Publicación de eventos en Kafka

**Objetivo:** Implementar la publicación de eventos en el topic de Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Implementar la lógica para publicar eventos en el topic de Kafka.
- Verificar que los eventos se publiquen correctamente en el topic.

**Entregable:** Lógica implementada para publicar eventos en el topic de Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Implementación de la lógica de publicación de eventos.
- Verificación de la correcta publicación de eventos.

</details>

### Fase 3: Consumo de eventos en Kafka

**Objetivo:** Implementar la lógica para consumir eventos del topic de Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Implementar la lógica para consumir eventos del topic de Kafka.
- Verificar que los eventos se consuman correctamente y se reflejen en la interfaz de usuario.

**Entregable:** Lógica implementada para consumir eventos del topic de Kafka y reflejarlos en la interfaz de usuario.

<details>
<summary>Pistas de conocimiento</summary>

- Implementación de la lógica de consumo de eventos.
- Verificación de la correcta reflexión de eventos en la interfaz de usuario.

</details>

### Fase 4: Integración y verificación del sistema

**Objetivo:** Integrar y verificar el sistema completo para asegurar la publicación y consumo de eventos en tiempo real.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Integrar las fases anteriores para asegurar la publicación y consumo de eventos en tiempo real.
- Verificar que el sistema funcione correctamente y muestre los eventos en tiempo real en la interfaz de usuario.

**Entregable:** Sistema integrado y verificado que muestra los eventos en tiempo real en la interfaz de usuario.

<details>
<summary>Pistas de conocimiento</summary>

- Integración de las fases anteriores.
- Verificación del funcionamiento del sistema completo.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es un topic de Kafka y cuál es su función en el sistema?
- **paraQueSirve**: ¿Para qué sirve la publicación y consumo de eventos en Kafka en este sistema?
- **comoSeUsa**: ¿Cómo se usa Kafka para publicar y consumir eventos en este sistema?
- **erroresComunes**: ¿Cuáles son los errores comunes al publicar y consumir eventos en Kafka y cómo se pueden evitar?
- **queDecisionesImplica**: ¿Qué decisiones implica la integración y verificación del sistema completo?

## Criterios de Evaluacion

- Configuración correcta del topic de Kafka.
- Implementación correcta de la lógica de publicación de eventos.
- Implementación correcta de la lógica de consumo de eventos.
- Integración y verificación correcta del sistema completo.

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

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

El proyecto esta listo para trabajar cuando este comando corre sin errores:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
