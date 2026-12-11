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