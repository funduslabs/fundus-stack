const KNOWN_METHODS: readonly string[] = [
  "CONNECT",
  "DELETE",
  "GET",
  "HEAD",
  "OPTIONS",
  "PATCH",
  "POST",
  "PUT",
  "QUERY",
  "TRACE",
] as const;

/**
 * `http.request.method` as OpenTelemetry defines it: a known method, or
 * `_OTHER`, so that made-up methods cannot grow the number of metric series.
 */
export function normalizeMethod(method: string): string {
  return KNOWN_METHODS.includes(method) ? method : "_OTHER";
}
