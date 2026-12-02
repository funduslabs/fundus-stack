/**
 * The URL of one OTLP/HTTP signal (`traces`, `metrics`) below the
 * collector's base URL, keeping a path prefix of the base URL.
 */
export function otlpSignalUrl(endpoint: string, signal: "traces" | "metrics"): string {
  const base = endpoint.endsWith("/") ? endpoint : `${endpoint}/`;
  return new URL(`v1/${signal}`, base).href;
}
