import { FundusError } from "@fundusstack/core";
import { fallbackPathOf } from "../accessLog/fallbackPathOf.ts";
import { recordAccessTarget } from "../accessLog/recordAccessTarget.ts";
import { notFound } from "../addressing/notFound.ts";
import { admitProductCall } from "./admitProductCall.ts";
import { callerOfToken } from "./callerOfToken.ts";
import { DOCUMENT_PATH } from "./DOCUMENT_PATH.ts";
import { forwardRequest } from "./forwardRequest.ts";
import { forwardThroughRoute } from "./forwardThroughRoute.ts";
import { INTERNAL_HEADERS } from "./INTERNAL_HEADERS.ts";
import type { IForwardProductCallArgs } from "./interfaces/IForwardProductCallArgs.ts";
import { versionOf } from "./versionOf.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";
import { useTenantTransport } from "../clients/useTenantTransport.ts";

/**
 * `/api/<slug>/v1/proxy/<target>`: a gateway route of a service to a target
 * outside the installation; the path is reserved for it in every service.
 */
const ROUTE_PATH = /^\/api\/[a-z][a-z0-9-]*\/v1\/proxy\/([^/]*)(?:\/|$)/u;

/** The name of the target of a gateway route. */
const ROUTE_TARGET = /^[a-z][a-z0-9-]{0,62}$/u;

/**
 * A call to a product, a customer service (`x-<name>`) or a gateway route of
 * a service (`/api/<slug>/v1/proxy/<target>/…`), in normalized form. The
 * gateway gets the receiver's JWT for the client's credential by token
 * exchange, `aud` the slug or, for a route, `<slug>/<target>`, and asks
 * `service-platform` with it whether the call may go on and where to
 * (`admitProductCall`; the answer to a call that may not is the answer to
 * the client). A product gets the request with the JWT as bearer token; the
 * cookie and the credential of the client stay behind. A customer service
 * is reached with the tenant's client certificate, trusted only with the
 * authority its registration names, and only at an address the address
 * guard allows. A route goes to its target the same way
 * (`forwardThroughRoute`); one that does not exist or is off is `404`.
 *
 * For the access log it records the OpenAPI document of a product, and the
 * tenant of the caller; none for a customer service or a route, whose server
 * a tenant entered.
 */
export async function forwardProductCall(input: IForwardProductCallArgs): Promise<Response> {
  const { event, fields, rawPath, service } = input;
  const target = service.startsWith("x-") ? undefined : ROUTE_PATH.exec(rawPath)?.[1];
  if (target !== undefined && !ROUTE_TARGET.test(target)) throw notFound(event.url.pathname);
  const receiver = target === undefined ? service : `${service}/${target}`;
  const admission = await admitProductCall({ fields, rawPath, receiver });
  if (!admission.isGranted) return admission.answer;
  const caller = callerOfToken(admission.token);
  fields.identifyCaller(caller);
  const tenant = admission.tenant;
  if (target !== undefined) {
    recordAccessTarget(event, {
      fallback: `/api/${service}/v1/proxy/{target}/{path}`,
      ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
    });
    if (!admission.isRoute || tenant === undefined) throw missingAdmission();
    return forwardThroughRoute({ fields, service, admission: { ...admission, tenant } });
  }
  recordAccessTarget(
    event,
    tenant === undefined
      ? {
          documentUrl: `${admission.base.replace(/\/+$/u, "")}/${DOCUMENT_PATH}/${versionOf(event.url.pathname)}`,
          fallback: fallbackPathOf(event.url.pathname, service),
          ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
        }
      : { tenantId: tenant.id },
  );
  // A customer service is trusted only with the authority of its registration, never a public one.
  if (admission.isRoute || (tenant !== undefined && tenant.authority === undefined)) throw missingAdmission();
  const agent =
    tenant?.authority === undefined
      ? undefined
      : await useTenantTransport().agentFor({
          tenantId: tenant.id,
          authority: tenant.authority,
          signal: fields.request.signal,
        });
  return forwardRequest({
    ...(agent === undefined ? {} : { agent }),
    fields,
    durations: useGatewayConfig().durations,
    transport: useInternalTransport(),
    base: admission.base,
    path: admission.path,
    service,
    headers: { authorization: `Bearer ${admission.token}` },
    withhold: new Set(["cookie", "authorization", "host", ...INTERNAL_HEADERS]),
  });
}

/** The `502` of an admission that does not fit the call. */
function missingAdmission(): FundusError {
  return new FundusError("bad_gateway", "service-platform sent no admission of this call.", { status: 502 });
}
