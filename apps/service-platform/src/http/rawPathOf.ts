import type { H3Event } from "nitro/h3";

/** The scheme and authority of an absolute-form request target (`http://host`). */
const ABSOLUTE_FORM_PATTERN = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/[^/?#]*/u;

/**
 * The path of a request as the client sent it, without scheme, authority
 * or query (a literal `#` stays, so the path check refuses it): on Node.js the raw request target (origin or absolute form),
 * before URL parsing resolves `.`, `..` and their percent-encoded forms;
 * elsewhere the parsed path.
 */
export function rawPathOf(event: H3Event): string {
  const target = event.req.runtime?.node?.req.url;
  if (target === undefined) return event.url.pathname;
  const path = target.replace(ABSOLUTE_FORM_PATTERN, "").split("?")[0] ?? "";
  return path === "" ? "/" : path;
}
