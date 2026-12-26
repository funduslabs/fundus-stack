import { FundusError } from "@fundusstack/platform-sdk/core";
import type { ILogCaller } from "@fundusstack/server-sdk/http";
import type { IAccessTarget } from "../accessLog/interfaces/IAccessTarget.ts";
import { fallbackPathOf } from "../accessLog/fallbackPathOf.ts";
import { recordAccessTarget } from "../accessLog/recordAccessTarget.ts";
import { notFound } from "../addressing/notFound.ts";
import { admitProductCall } from "./admitProductCall.ts";
import { callerOfToken } from "./callerOfToken.ts";
import { DOCUMENT_PATH } from "./DOCUMENT_PATH.ts";
import { forwardRequest } from "./forwardRequest.ts";
import { forwardThroughRoute } from "./forwardThroughRoute.ts";
import { INTERNAL_HEADERS } from "./INTERNAL_HEADERS.ts";
import type { IGrantedAdmission } from "./interfaces/IGrantedAdmission.ts";
import type { IForwardProductCallArgs } from "./interfaces/IForwardProductCallArgs.ts";
import { versionOf } from "./versionOf.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";
import { useTenantTransport } from "../clients/useTenantTransport.ts";
import { forwardWithinRateLimits } from "../rateLimits/forwardWithinRateLimits.ts";

/**
 * `/api/<slug>/v1/proxy/<target>`: a gateway route of a service to a target
 * outside the installation; the path is reserved for it in every service.
 */
const ROUTE_PATH = /^\/api\/[a-z][a-z0-9-]*\/v1\/proxy\/([^/]*)(?:\/|$)/u;

/** The name of the target of a gateway route. */
const ROUTE_TARGET = /^[a-z][a-z0-9-]{0,62}$/u;

/**
 * A call to a product, a customer service (`x-<name>`) or a gateway route of
 * a service (`/api/<slug>/v1/proxy/<target>/…`), in normalized form; on the
 * operator address a call to a service of the operators
 * (`platform.operatorServices`), with the operator's JWT for its slug, and
 * nothing else. The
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
 * The call counts against the rate limits of the service
 * (`forwardWithinRateLimits`): per tenant and per credential once admitted,
 * else per client address.
 *
 * For the access log it records the OpenAPI document of a product, and the
 * tenant of the caller; none for a customer service or a route, whose server
 * a tenant entered.
 *
 * @param input - The request, its raw path and the slug of the service it calls.
 * @returns The answer of the receiver, or the platform's answer to a call that may not go on.
 */
export async function forwardProductCall(input: IForwardProductCallArgs): Promise<Response> {
  const { fields, rawPath, service } = input;
  const target = routeTargetOf(input);
  const receiver = target === undefined ? service : `${service}/${target}`;
  const admission = await admitProductCall({
    fields,
    rawPath,
    receiver,
    isOperatorAddress: input.isOperatorAddress,
  });
  if (!admission.isGranted) {
    const answer = admission.answer;
    return forwardWithinRateLimits(
      { service, caller: { clientAddress: fields.clientAddress } },
      async () => answer,
    );
  }
  const caller = callerOfToken(admission.token);
  fields.identifyCaller(caller);
  const limited = {
    service,
    caller: {
      credentialHash: admission.credentialHash,
      ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
    },
  };
  if (target !== undefined) {
    return forwardWithinRateLimits(limited, () => throughRoute(input, admission, caller));
  }
  return forwardWithinRateLimits(limited, () => toProduct(input, admission, caller));
}

/**
 * The target of a gateway route the call names, `undefined` for none; `404`
 * for a target of no valid name, and on the operator address for a customer
 * service or a route, since it reaches only the services of the operators.
 */
function routeTargetOf(input: IForwardProductCallArgs): string | undefined {
  const { event, rawPath, service } = input;
  const isCustomerService = service.startsWith("x-");
  const target = isCustomerService ? undefined : ROUTE_PATH.exec(rawPath)?.[1];
  if (target !== undefined && !ROUTE_TARGET.test(target)) throw notFound(event.url.pathname);
  if (input.isOperatorAddress && (isCustomerService || target !== undefined))
    throw notFound(event.url.pathname);
  return target;
}

/** A call through a gateway route, recorded with the route's path for the access log. */
function throughRoute(
  input: IForwardProductCallArgs,
  admission: IGrantedAdmission,
  caller: ILogCaller,
): Promise<Response> {
  const { service } = input;
  recordAccessTarget(input.event, {
    fallback: `/api/${service}/v1/proxy/{target}/{path}`,
    ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
  });
  const tenant = admission.tenant;
  if (!admission.isRoute || tenant === undefined) throw missingAdmission();
  return forwardThroughRoute({ fields: input.fields, service, admission: { ...admission, tenant } });
}

/** A call to a product or, with the tenant's client certificate, to a customer service. */
async function toProduct(
  input: IForwardProductCallArgs,
  admission: IGrantedAdmission,
  caller: ILogCaller,
): Promise<Response> {
  const { fields, service } = input;
  const tenant = admission.tenant;
  recordAccessTarget(
    input.event,
    tenant === undefined ? productTargetOf(input, admission, caller) : { tenantId: tenant.id },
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

/** What the access log learns of a call to a product: its OpenAPI document, its fallback path and the tenant. */
function productTargetOf(
  input: IForwardProductCallArgs,
  admission: IGrantedAdmission,
  caller: ILogCaller,
): IAccessTarget {
  const { pathname } = input.event.url;
  return {
    documentUrl: `${admission.base.replace(/\/+$/u, "")}/${DOCUMENT_PATH}/${versionOf(pathname)}`,
    fallback: fallbackPathOf(pathname, input.service),
    ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
  };
}

/** The `502` of an admission that does not fit the call. */
function missingAdmission(): FundusError {
  return new FundusError("bad_gateway", "service-platform sent no admission of this call.", { status: 502 });
}
