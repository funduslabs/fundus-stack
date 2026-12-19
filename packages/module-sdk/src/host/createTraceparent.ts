/** A new W3C `traceparent` (version 00, sampled) for a request that starts a trace.
 *
 * @returns The header value `00-<trace id>-<span id>-01` with random ids.
 */
export function createTraceparent(): string {
  return `00-${randomHex(16)}-${randomHex(8)}-01`;
}

function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
