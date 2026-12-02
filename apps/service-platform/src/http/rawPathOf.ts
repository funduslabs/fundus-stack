import type { H3Event } from "nitro/h3";

/**
 * The path of a request as the client sent it, without the query: on
 * Node.js the raw request target, before URL parsing resolves `.`, `..`
 * and their percent-encoded forms; elsewhere the parsed path.
 */
export function rawPathOf(event: H3Event): string {
  const target = event.req.runtime?.node?.req.url;
  return target === undefined ? event.url.pathname : (target.split("?")[0] ?? "");
}
