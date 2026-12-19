/**
 * The URL of one OTLP/HTTP signal (`traces`, `metrics`) below the
 * collector's base URL, keeping a path prefix of the base URL.
 *
 * @param endpoint - The base URL of the collector.
 * @param signal - The signal whose URL is wanted.
 * @returns The URL with `/v1/traces` or `/v1/metrics` appended.
 */
export function otlpSignalUrl(endpoint: string, signal: "traces" | "metrics"): string {
  const base = endpoint.endsWith("/") ? endpoint : `${endpoint}/`;
  return new URL(`v1/${signal}`, base).href;
}
