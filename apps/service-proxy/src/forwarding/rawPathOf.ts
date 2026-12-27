import type { H3Event } from "nitro/h3";

/** The scheme and authority of an absolute-form request target (`http://host`). */
const ABSOLUTE_FORM_PATTERN = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/[^/?#]*/u;

/**
 * The path of a request as the client sent it, without scheme, authority
 * or query: on Node.js the raw request target, before URL parsing resolves
 * `.`, `..` and their percent-encoded forms.
 *
 * @param event - The request; off Node.js its parsed path is used.
 * @returns The raw path, `/` when it is empty.
 */
export function rawPathOf(event: H3Event): string {
  const target = event.req.runtime?.node?.req.url;
  if (target === undefined) return event.url.pathname;
  const path = target.replace(ABSOLUTE_FORM_PATTERN, "").split("?")[0] ?? "";
  return path === "" ? "/" : path;
}
