import { normalizeAddress } from "./normalizeAddress.ts";

/**
 * The address of the socket of a request, which the server adds as `ip`,
 * normalized (`normalizeAddress`); empty when the server added none.
 */
export function socketAddressOf(request: Request): string {
  return normalizeAddress((request as Request & { readonly ip?: string }).ip ?? "");
}
