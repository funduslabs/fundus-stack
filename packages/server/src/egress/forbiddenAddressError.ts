import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";

/**
 * The error for a connection to a forbidden address.
 *
 * @param host - The name or address asked for.
 * @returns The `502` `outbound_address_forbidden` error.
 */
export function forbiddenAddressError(host: string): RequestError {
  return {
    code: "outbound_address_forbidden",
    detail: `The address of ${host} must not be reached.`,
    log: { host },
  };
}
