import type { IProxiedRequest } from "../interfaces/IProxiedRequest.ts";
import { isTrustedProxy } from "./isTrustedProxy.ts";
import { socketAddressOf } from "./socketAddressOf.ts";

/**
 * The URL of a request as its client sent it: the URL the server parsed,
 * with the scheme of `X-Forwarded-Proto` (`http` or `https`) when the
 * socket is a trusted proxy (`http.trustedProxies`, addresses or networks). A reverse proxy or
 * the gateway may end the client's TLS, or speak TLS of its own to the
 * service, so only it knows the scheme the client used. The header of any
 * other peer is ignored.
 *
 * @param input - The request, the address of its socket and the trusted proxies.
 * @returns The URL of the request, with the scheme the client used.
 */
export function readRequestUrl(input: IProxiedRequest): URL {
  const url = new URL(input.request.url);
  const forwarded = input.request.headers.get("x-forwarded-proto")?.split(",", 1)[0]?.trim().toLowerCase();
  const isTrusted = isTrustedProxy(socketAddressOf(input.request), input.trustedProxies);
  if (isTrusted && (forwarded === "http" || forwarded === "https")) url.protocol = `${forwarded}:`;
  return url;
}
