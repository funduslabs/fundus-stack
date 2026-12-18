import { FundusError } from "@fundusstack/core";
import { toHttpError } from "@fundusstack/server";
import { peerCommonNameOf } from "@fundusstack/mtls";
import type { Middleware } from "nitro/h3";
import { z } from "zod";
import { findTenantById } from "../repositories/findTenantById.ts";
import { GATEWAY_NAME } from "../constants/GATEWAY_NAME.ts";
import { readRequestContext } from "./readRequestContext.ts";

/** Where the gateway sends the certificate requests of a tenant. */
const CLIENT_CERTIFICATE_PATH = "/_internal/client-certificates";

/** The body of a certificate request: the tenant and one PEM of at most 8 KiB. */
const requestBodySchema = z.object({ tenantId: z.uuid(), request: z.string().min(1).max(8192) });

/**
 * The authority of the tenants for `service-gateway`: `POST
 * /_internal/client-certificates` with `{ tenantId, request }`, a
 * certificate request of the gateway for that tenant (the one its admission
 * named), signed by the tenant's authority and answered with
 * `{ certificate }`; `404` for a tenant that is not active. Only a
 * peer with the gateway's certificate of the internal authority (common
 * name `service-gateway`) that also sends `X-Fundus-Admission: 1`, which
 * the gateway removes from the requests of clients and answers `404` for
 * this path, is answered (`403`), so it exists only with
 * `platform.http.tls` (`404` without). The keys stay with the gateway. A
 * Nitro middleware, not an operation of the platform's API document.
 */
export const clientCertificateMiddleware: Middleware = async (event, next) => {
  if (event.url.pathname !== CLIENT_CERTIFICATE_PATH) return next();
  const context = readRequestContext(event);
  if (context.config.http.tls === undefined) {
    throw new FundusError("not_found", "Client certificates need platform.http.tls.", { status: 404 });
  }
  const isGateway =
    peerCommonNameOf(event.req.runtime?.node?.req.socket) === GATEWAY_NAME &&
    event.req.headers.get("x-fundus-admission") === "1";
  if (!isGateway) {
    throw new FundusError("forbidden", "Only service-gateway asks for client certificates.", { status: 403 });
  }
  if (event.req.method !== "POST") {
    throw new FundusError("method_not_allowed", `${event.req.method} is not allowed here.`, {
      status: 405,
      details: { headers: { allow: "POST" } },
    });
  }
  const body = requestBodySchema.safeParse(await event.req.json().catch(() => undefined));
  if (!body.success) {
    throw new FundusError("invalid_request", "The body must hold a tenant and a certificate request.", {
      status: 400,
    });
  }
  const tenant = await findTenantById(context, { tenantId: body.data.tenantId });
  if (tenant?.status !== "active") throw new FundusError("not_found", "No such tenant.", { status: 404 });
  const certificate = await context.httpOperations.signTenantClientCertificate(context, body.data);
  if (!certificate.isOk) throw toHttpError(certificate.error);
  return Response.json({ certificate: certificate.value });
};
