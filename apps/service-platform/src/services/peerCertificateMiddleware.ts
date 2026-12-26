import { toHttpError } from "@fundusstack/server-sdk/http";
import { isAuthorizedPeer } from "@fundusstack/server-sdk/mtls";
import type { Middleware } from "nitro/h3";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/** What a peer without a client certificate may still ask: the health checks of the kubelet. */
const HEALTH_PATHS: readonly string[] = [
  "/api/platform/v1/health/live",
  "/api/platform/v1/health/ready",
] as const;

/**
 * Mutual TLS inside the installation: with `platform.http.tls` every
 * request is `403` `forbidden` unless its connection presented a client
 * certificate of the internal authority, such as the one of
 * `service-gateway`. Only `GET` and `HEAD` of `/api/platform/v1/health/live` and
 * `…/health/ready` go on without one, so that the kubelet, which presents
 * no certificate, can probe the platform; they reveal nothing. The TLS
 * handshake itself lets such a connection in only for that reason.
 * Without `platform.http.tls` the platform serves plain HTTP and every
 * request goes on.
 *
 * @param event - The request event, with its path, method and TLS socket.
 * @param next - Hands every permitted request on to the routes.
 * @returns What `next` returns, or the `forbidden` answer.
 */
export const peerCertificateMiddleware: Middleware = async (event, next) => {
  if (usePlatformConfig().http.tls === undefined) return next();
  const isProbe = HEALTH_PATHS.includes(event.url.pathname) && ["GET", "HEAD"].includes(event.req.method);
  if (isProbe || isAuthorizedPeer(event.req.runtime?.node?.req.socket)) return next();
  return toHttpError({ code: "forbidden", detail: "A client certificate of the installation is required." });
};
