import { normalizeAddress } from "./normalizeAddress.ts";

/**
 * The address of the socket of a request, which the server adds as `ip`,
 * normalized (`normalizeAddress`); empty when the server added none.
 *
 * @param request - The request the server received, with the `ip` it added.
 * @returns The socket address, or an empty string.
 */
export function socketAddressOf(request: Request): string {
  return normalizeAddress("ip" in request && typeof request.ip === "string" ? request.ip : "");
}
