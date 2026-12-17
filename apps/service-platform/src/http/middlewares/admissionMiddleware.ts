import { FundusError } from "@fundusstack/core";
import { readBearerToken } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";
import { resourceMetadataChallengeOf } from "../../services/resourceMetadataChallengeOf.ts";
import { isProductEnabled } from "../../services/isProductEnabled.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../shared/products/findRegisteredProduct.ts";
import { enforceRateLimit } from "../../shared/rateLimits/enforceRateLimit.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { admitCustomerService } from "./admitCustomerService.ts";
import { admitGatewayRoute } from "./admitGatewayRoute.ts";
import { tenantOfAddress } from "./tenantOfAddress.ts";
import { tenantOfJwt } from "./tenantOfJwt.ts";

/** The header with which `service-gateway` asks whether it may forward a request. */
const ADMISSION_HEADER = "x-fundus-admission";

/** `/api/<slug>` and what follows it. */
const PRODUCT_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** `/api/<slug>/v1/proxy/<target>` and what follows it: a gateway route of a service. */
const ROUTE_PATH = /^\/api\/[a-z][a-z0-9-]*\/v1\/proxy\/([^/]*)(\/.*)?$/u;

/**
 * The admission of a call to a product, for `service-gateway`. The gateway
 * gets the JWT of the product for the client's session or token by token
 * exchange (policy § 9.2 (6)), sends the request it received (same method,
 * host, path and query, but no body, no cookie and no other credential) with
 * that JWT and the header `X-Fundus-Admission: 1`, and forwards the original
 * itself with the JWT when the answer is `200`; every other answer is the
 * answer to the client. It reads no cookie and no opaque token (§ 9.5 (3)).
 *
 * It takes the tenant from the JWT, never from the host, authenticates the
 * JWT for this product (`authenticateReceiverJwt`; `401`, with
 * `resource_metadata` on a path a manifest declares as an OAuth resource),
 * refuses unknown products and products that are not enabled for the tenant
 * (`404`, the same answer), applies the product's rate limits per tenant and
 * per caller (`429`) and checks that the product is available (`503`). It
 * checks no permission: the product does that itself.
 *
 * The answer names the product's address (`base`) and the path below it with
 * the query (`path`). Every other request, a request for a
 * path outside `/api/<slug>/` and one without the header included, goes
 * on to the routes. It runs as a Nitro middleware
 * (`src/middleware/05.admission.ts`), after request id and error hand-over.
 *
 * A customer service (`x-<name>`) of the tenant is admitted the same way
 * (`admitCustomerService`), without the rate limits of a product; the
 * answer also names its tenant and the authority of its server certificate.
 * `/api/<slug>/v1/proxy/<target>/…` of a service is a gateway route
 * (`admitGatewayRoute`): its JWT is for `<slug>/<target>`, and the answer
 * names the target's address, the tenant and, when the route has one, the
 * authority of its server certificate. It counts towards the rate limits of
 * the service.
 *
 * Only `service-gateway` may reach this service. The header is no secret:
 * whoever sends it gets what the call would have been allowed anyway.
 */
export const admissionMiddleware: Middleware = async (event, next) => {
  if (event.req.headers.get(ADMISSION_HEADER) !== "1") return next();
  const context = readRequestContext(event);
  const match = PRODUCT_PATH.exec(event.url.pathname);
  const slug = match?.[1];
  if (slug === undefined || slug === "platform") return next();
  const route = slug.startsWith("x-") ? null : ROUTE_PATH.exec(context.url.pathname);
  const receiver = route === null ? slug : `${slug}/${route[1] ?? ""}`;
  const token = readBearerToken(context.request);
  const claimed =
    token === undefined ? undefined : await tenantOfJwt(context, { token, beingDeleted: false });
  const tenant = claimed === "none" ? undefined : claimed;
  const tenanted: RequestContext = { ...context, ...(tenant === undefined ? {} : { tenant }) };
  const principal =
    token === undefined || tenant === undefined
      ? undefined
      : await context.httpOperations.authenticateReceiverJwt(tenanted, { tenant, token, receiver });
  if (tenant === undefined || principal === undefined) throw await unauthenticated(context);
  const caller: RequestContext = { ...tenanted, principal };
  if (slug.startsWith("x-")) {
    return admitCustomerService(caller, { slug, path: `${match?.[2] ?? "/"}${context.url.search}` });
  }
  const product = findRegisteredProduct(caller, slug);
  // A product that is not enabled for the tenant answers exactly like one that does not exist.
  if (product === undefined || !(await isProductEnabled(caller, { tenantId: tenant.id, product: slug }))) {
    throw new FundusError("not_found", `No operation has the path ${context.url.pathname}.`, { status: 404 });
  }
  const windowMs = caller.config.durations.rateLimitWindow;
  await enforceRateLimit(caller, {
    policy: "tenant",
    key: `proxy:${slug}:tenant:${tenant.id}`,
    limit: product.config.rateLimits.perTenant,
    windowMs,
  });
  await enforceRateLimit(caller, {
    policy: "credential",
    key: `proxy:${slug}:credential:${principal.id}`,
    limit: product.config.rateLimits.perCredential,
    windowMs,
  });
  if (route !== null) {
    return admitGatewayRoute(caller, {
      route: { service: slug, target: route[1] ?? "" },
      path: `${route[2] ?? "/"}${context.url.search}`,
    });
  }
  if (product.status !== "available") {
    throw new FundusError("product_unavailable", `${product.slug} cannot be reached right now.`, {
      status: 503,
    });
  }
  return Response.json({ base: product.config.origin, path: `${match?.[2] ?? "/"}${context.url.search}` });
};

/**
 * The `401` of an admission without a JWT that checks out; on a path a
 * manifest declares as an OAuth resource with `resource_metadata` of the
 * tenant of the host, as the client finds it there (RFC 9728, an answer of
 * the authorisation server).
 */
async function unauthenticated(context: RequestContext): Promise<FundusError> {
  const tenant = await tenantOfAddress(context, { beingDeleted: false }).catch(() => undefined);
  const challenge =
    tenant === undefined
      ? undefined
      : resourceMetadataChallengeOf({ ...context, tenant }, { path: context.url.pathname });
  return new FundusError("unauthenticated", "A valid credential is required.", {
    status: 401,
    details: challenge === undefined ? {} : { headers: { "www-authenticate": challenge } },
  });
}
