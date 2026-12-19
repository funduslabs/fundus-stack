import type { IProxiedRequest } from "../interfaces/IProxiedRequest.ts";
import { isTrustedProxy } from "./isTrustedProxy.ts";
import { normalizeAddress } from "./normalizeAddress.ts";
import { socketAddressOf } from "./socketAddressOf.ts";

/**
 * The address of the client of a request: the socket address, or, when the
 * socket is a trusted proxy (`platform.http.trustedProxies`, addresses or
 * networks in CIDR notation), the last
 * address in `X-Forwarded-For` that is not a trusted proxy.
 *
 * @param input - The request, the address of its socket and the trusted proxies.
 * @returns The address of the client.
 */
export function readClientAddress(input: IProxiedRequest): string {
  const socket = socketAddressOf(input.request);
  const forwarded = input.request.headers.get("x-forwarded-for");
  if (forwarded === null || !isTrustedProxy(socket, input.trustedProxies)) return socket;
  const chain = forwarded
    .split(",")
    .map((address) => normalizeAddress(address.trim()))
    .filter((address) => address !== "");
  const client = chain.toReversed().find((address) => !isTrustedProxy(address, input.trustedProxies));
  return client ?? chain[0] ?? socket;
}
