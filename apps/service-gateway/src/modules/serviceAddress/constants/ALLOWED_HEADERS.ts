/**
 * The only headers of the client that reach a service at its public address:
 * what a JSON:API request, CORS, conditional requests and `Idempotency-Key`
 * need. The trace context and `X-Forwarded-*` are the gateway's own
 * (`forwardRequest`). A service that needs another one gets it here, with a
 * scenario in `serviceAddresses.feature`.
 */
export const ALLOWED_HEADERS: readonly string[] = [
  "accept",
  "accept-language",
  "content-type",
  "origin",
  "access-control-request-method",
  "access-control-request-headers",
  "if-match",
  "if-none-match",
  "idempotency-key",
] as const;
