import { FundusError } from "@fundusstack/core";
import { isAuthorizedPeer } from "@fundusstack/mtls";
import type { Middleware } from "nitro/h3";
import { readApplicationContext } from "../../readApplicationContext.ts";

/** What a peer without a client certificate may still ask: the health checks of the kubelet. */
const HEALTH_PATHS: ReadonlySet<string> = new Set(["/health/live", "/health/ready"]);

/**
 * Mutual TLS inside the installation: with `platform.http.tls` every
 * request is `403` `forbidden` unless its connection presented a client
 * certificate of the internal authority, such as the one of
 * `service-gateway`. Only `GET` and `HEAD` of `/health/live` and
 * `/health/ready` go on without one, so that the kubelet, which presents
 * no certificate, can probe the platform; they reveal nothing. The TLS
 * handshake itself lets such a connection in only for that reason.
 * Without `platform.http.tls` the platform serves plain HTTP and every
 * request goes on.
 */
export const peerCertificateMiddleware: Middleware = async (event, next) => {
  if (readApplicationContext(event).config.http.tls === undefined) return next();
  const isProbe = HEALTH_PATHS.has(event.url.pathname) && ["GET", "HEAD"].includes(event.req.method);
  if (isProbe || isAuthorizedPeer(event.req.runtime?.node?.req.socket)) return next();
  throw new FundusError("forbidden", "A client certificate of the installation is required.", {
    status: 403,
  });
};
