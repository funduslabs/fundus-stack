import type { IMtlsRequestInit } from "../interfaces/IMtlsRequestInit.ts";

/** The methods that may be sent again without changing what the first one did (RFC 9110 § 9.2.2). */
const IDEMPOTENT_METHODS: readonly string[] = ["GET", "HEAD", "OPTIONS", "TRACE", "PUT", "DELETE"] as const;

/**
 * Whether a request may be sent once more after its connection broke: an
 * idempotent method, or an `Idempotency-Key` with which the server
 * recognises a repetition, and a body that can be sent again (no stream).
 *
 * @param init - The request.
 * @returns Whether to send it again.
 */
export function isReplayableRequest(init: IMtlsRequestInit | undefined): boolean {
  if (init?.body instanceof ReadableStream) return false;
  if (IDEMPOTENT_METHODS.includes((init?.method ?? "GET").toUpperCase())) return true;
  const headers = new Headers(init?.headers);
  return headers.has("idempotency-key");
}
