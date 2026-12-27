import { ALLOWED_HEADERS } from "../constants/ALLOWED_HEADERS.ts";

/**
 * The headers of a client that do not go to a service at its public address:
 * every one that is not in `ALLOWED_HEADERS`.
 *
 * @param headers - The headers of the request.
 * @returns Their names in lower case.
 */
export function withheldHeadersOf(headers: Headers): ReadonlySet<string> {
  return new Set([...headers.keys()].filter((name) => !ALLOWED_HEADERS.includes(name)));
}
