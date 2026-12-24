import { WITHHELD_HEADERS } from "../constants/WITHHELD_HEADERS.ts";

/** The headers of the installation and of its proxies, which only they may set. */
const RESERVED_PREFIX = /^x-(?:fundus|forwarded)-/u;

/**
 * The headers of a client that do not go to a service at its public address:
 * `WITHHELD_HEADERS` and every `X-Fundus-*` and `X-Forwarded-*`. The gateway
 * sets the `X-Forwarded-*` it vouches for itself.
 *
 * @param headers - The headers of the request.
 * @returns Their names in lower case.
 */
export function withheldHeadersOf(headers: Headers): ReadonlySet<string> {
  return new Set([...WITHHELD_HEADERS, ...[...headers.keys()].filter((name) => RESERVED_PREFIX.test(name))]);
}
