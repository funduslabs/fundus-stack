import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IRequestError, toHttpError } from "@fundusstack/server-sdk/http";
import type { H3Event, Middleware } from "nitro/h3";
import { signTenantClientCertificateRequestSchema } from "../schemas/signTenantClientCertificateRequestSchema.ts";
import { findTenantById } from "../repositories/findTenantById.ts";
import { readOperationsContext } from "./readOperationsContext.ts";
import { gatewayPeerRefusalOf } from "./gatewayPeerRefusalOf.ts";

/** Where the gateway sends the certificate requests of a tenant. */
const CLIENT_CERTIFICATE_PATH = "/_internal/client-certificates";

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
 *
 * @param event - The request event of the gateway, with its peer certificate and body.
 * @param next - Hands every request for another path on to the routes.
 * @returns The signed certificate, the error answer, or what `next` returns.
 */
export const clientCertificateMiddleware: Middleware = async (event, next) => {
  if (event.url.pathname !== CLIENT_CERTIFICATE_PATH) return next();
  const answer = await signForGateway(event);
  return answer.isOk ? answer.value : toHttpError(answer.error);
};

/** The answer to the gateway's request for a client certificate. */
async function signForGateway(event: H3Event): Promise<IResult<Response, IRequestError>> {
  const context = readOperationsContext(event);
  if (!context.isOk) return context;
  const refusal = gatewayPeerRefusalOf(event, "Client certificates");
  if (refusal !== undefined) return err(refusal);
  const json = await attempt<unknown>(() => event.req.json());
  const body = signTenantClientCertificateRequestSchema.safeParse(json.isOk ? json.value : undefined);
  if (!body.success) {
    return err({ code: "invalid_request", detail: "The body must hold a tenant and a certificate request." });
  }
  const tenant = await findTenantById({ tenantId: body.data.tenantId });
  if (tenant?.status !== "active") return err({ code: "not_found", detail: "No such tenant." });
  const certificate = await context.value.httpOperations.signTenantClientCertificate(
    context.value,
    body.data,
  );
  return certificate.isOk ? ok(Response.json({ certificate: certificate.value })) : certificate;
}
