import type { ClientAddressInput } from "./interfaces/ClientAddressInput.ts";

/**
 * The address of the client of a request: the socket address, or, when the
 * socket is a trusted proxy (`platform.http.trustedProxies`), the last
 * address in `X-Forwarded-For` that is not a trusted proxy.
 */
export function readClientAddress(input: ClientAddressInput): string {
  const socket = normalizeAddress((input.request as Request & { readonly ip?: string }).ip ?? "");
  const forwarded = input.request.headers.get("x-forwarded-for");
  if (forwarded === null || !input.trustedProxies.includes(socket)) return socket;
  const chain = forwarded
    .split(",")
    .map((address) => normalizeAddress(address.trim()))
    .filter((address) => address !== "");
  const client = chain.toReversed().find((address) => !input.trustedProxies.includes(address));
  return client ?? chain[0] ?? socket;
}

/** An IPv4 address mapped into IPv6 (`::ffff:10.0.0.1`) as plain IPv4. */
function normalizeAddress(address: string): string {
  return address.toLowerCase().startsWith("::ffff:") && address.includes(".") ? address.slice(7) : address;
}
