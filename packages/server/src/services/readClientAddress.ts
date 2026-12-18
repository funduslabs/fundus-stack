import type { ClientAddressInput } from "../interfaces/ClientAddressInput.ts";
import { normalizeAddress } from "./normalizeAddress.ts";
import { socketAddressOf } from "./socketAddressOf.ts";

/**
 * The address of the client of a request: the socket address, or, when the
 * socket is a trusted proxy (`platform.http.trustedProxies`), the last
 * address in `X-Forwarded-For` that is not a trusted proxy.
 */
export function readClientAddress(input: ClientAddressInput): string {
  const socket = socketAddressOf(input.request);
  const forwarded = input.request.headers.get("x-forwarded-for");
  if (forwarded === null || !input.trustedProxies.includes(socket)) return socket;
  const chain = forwarded
    .split(",")
    .map((address) => normalizeAddress(address.trim()))
    .filter((address) => address !== "");
  const client = chain.toReversed().find((address) => !input.trustedProxies.includes(address));
  return client ?? chain[0] ?? socket;
}
