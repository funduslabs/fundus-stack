import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readBearerToken, type IRequestError, toHttpError } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import { resourceMetadataChallengeOf } from "./resourceMetadataChallengeOf.ts";
import { isProductEnabled } from "./isProductEnabled.ts";
import type { IPrincipal } from "../interfaces/IPrincipal.ts";
import type { IOperationsContext } from "../interfaces/IOperationsContext.ts";
import type { ITenant } from "../interfaces/ITenant.ts";
import type { IRegisteredProduct } from "../interfaces/IRegisteredProduct.ts";
import type { ITenantProduct } from "../interfaces/ITenantProduct.ts";
import { findModuleService } from "./findModuleService.ts";
import { findRegisteredProduct } from "./findRegisteredProduct.ts";
import { readOperationsContext } from "./readOperationsContext.ts";
import { admitCustomerService } from "./admitCustomerService.ts";
import { admitProxyRoute } from "./admitProxyRoute.ts";
import { admitOperatorService } from "./admitOperatorService.ts";
import { tenantOfAddress } from "./tenantOfAddress.ts";
import { tenantOfJwt } from "./tenantOfJwt.ts";

/** The header with which `service-proxy` asks whether it may forward a request. */
const ADMISSION_HEADER = "x-fundus-admission";

/** `/api/<slug>` and what follows it. */
const PRODUCT_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** `/api/<slug>/v1/proxy/<target>` and what follows it: a proxy route of a service. */
const ROUTE_PATH = /^\/api\/[a-z][a-z0-9-]*\/v1\/proxy\/([^/]*)(\/.*)?$/u;

/**
 * The admission of a call to a product, for `service-proxy`. The proxy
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
 * (`404`, the same answer) and checks that the product is available (`503`).
 * It checks no permission: the product does that itself, and counts no rate
 * limit: `service-proxy` does that before it asks.
 *
 * The service of a module without a product (`findModuleService`) is admitted
 * the same way for every tenant: nobody enables it.
 *
 * The answer names the product's address (`base`) and the path below it with
 * the query (`path`). Every other request, a request for a
 * path outside `/api/<slug>/` and one without the header included, goes
 * on to the routes. It runs as a Nitro middleware
 * (`src/middleware/05.admission.ts`), after the request fields and error hand-over.
 *
 * A customer service (`x-<name>`) of the tenant is admitted the same way
 * (`admitCustomerService`); the answer also names its tenant and the
 * authority of its server certificate.
 * `/api/<slug>/v1/proxy/<target>/…` of a service is a proxy route
 * (`admitProxyRoute`): its JWT is for `<slug>/<target>`, and the answer
 * names the target's address, the tenant and, when the route has one, the
 * authority of its server certificate.
 *
 * On the operator address a call to `/api/<slug>/…` is one to a service of
 * the operators (`admitOperatorService`): its JWT is an operator's for the
 * slug, and no product, customer service or proxy route is reached there.
 *
 * Only `service-proxy` may reach this service. The header is no secret:
 * whoever sends it gets what the call would have been allowed anyway.
 *
 * @param event - The request event, with the admission header and the product path.
 * @param next - Hands every request that is no admission on to the routes.
 * @returns The admission answer, the error answer, or what `next` returns.
 */
export const admissionMiddleware: Middleware = async (event, next) => {
  if (event.req.headers.get(ADMISSION_HEADER) !== "1") return next();
  const match = PRODUCT_PATH.exec(event.url.pathname);
  const slug = match?.[1];
  if (slug === undefined || slug === "platform") return next();
  const context = readOperationsContext(event);
  if (!context.isOk) return toHttpError(context.error);
  const rest = match?.[2] ?? "/";
  const admitted = context.value.httpOperations.servesOperators(context.value)
    ? await admitOperatorService(context.value, { slug, rest })
    : await admit(context.value, { slug, rest });
  return admitted.isOk ? admitted.value : toHttpError(admitted.error);
};

/** The answer of the admission of a call to the product `slug`, `rest` being the path below `/api/<slug>`. */
async function admit(
  context: IOperationsContext,
  input: { readonly slug: string; readonly rest: string },
): Promise<IResult<Response, IRequestError>> {
  const { slug } = input;
  const route = slug.startsWith("x-") ? null : ROUTE_PATH.exec(context.url.pathname);
  const caller = await callerOf(context, receiverOf(slug, route));
  if (!caller.isOk) return caller;
  const path = `${input.rest}${context.url.search}`;
  if (slug.startsWith("x-")) {
    return admitCustomerService(caller.value, { slug, path });
  }
  const service = route === null ? findModuleService(slug) : undefined;
  if (service !== undefined) return ok(Response.json({ base: service.origin, path }));
  return admitProduct(caller.value, { slug, route, path });
}

/** The answer of the admission of a call to a product, or to one of its proxy routes, by a caller whose JWT checked out. */
async function admitProduct(
  context: IOperationsContext & { readonly tenant: ITenant; readonly principal: IPrincipal },
  input: { readonly slug: string; readonly route: RegExpExecArray | null; readonly path: string },
): Promise<IResult<Response, IRequestError>> {
  const { slug, route, path } = input;
  const product = await enabledProductOf(context, { tenantId: context.tenant.id, product: slug });
  // A product that is not enabled for the tenant answers exactly like one that does not exist.
  if (product === undefined) {
    return err({ code: "not_found", detail: `No operation has the path ${context.url.pathname}.` });
  }
  if (route !== null) {
    return admitProxyRoute(context, {
      route: { service: slug, target: route[1] ?? "" },
      path: `${route[2] ?? "/"}${context.url.search}`,
    });
  }
  if (product.status !== "available") {
    return err({ code: "product_unavailable", detail: `${product.slug} cannot be reached right now.` });
  }
  return ok(Response.json({ base: product.config.origin, path }));
}

/** The receiver of the caller's JWT: the product, or `<slug>/<target>` for a proxy route of a service. */
function receiverOf(slug: string, route: RegExpExecArray | null): string {
  return route === null ? slug : `${slug}/${route[1] ?? ""}`;
}

/** The registered product with the slug when it is enabled for the tenant, else `undefined`. */
async function enabledProductOf(
  context: IOperationsContext,
  input: ITenantProduct,
): Promise<IRegisteredProduct | undefined> {
  const product = findRegisteredProduct(input.product);
  if (product === undefined) return undefined;
  return (await isProductEnabled(context, input)) ? product : undefined;
}

/** The caller of an admission, with the tenant and the principal of its JWT for the receiver, or `401`. */
async function callerOf(
  context: IOperationsContext,
  receiver: string,
): Promise<
  IResult<IOperationsContext & { readonly tenant: ITenant; readonly principal: IPrincipal }, IRequestError>
> {
  const token = readBearerToken(context.request);
  const claimed = token === undefined ? undefined : await tenantOfJwt({ token, isBeingDeleted: false });
  const tenant = claimed === "none" ? undefined : claimed;
  const tenanted: IOperationsContext = { ...context, ...(tenant === undefined ? {} : { tenant }) };
  const principal =
    token === undefined || tenant === undefined
      ? undefined
      : await context.httpOperations.authenticateReceiverJwt(tenanted, { tenant, token, receiver });
  if (tenant === undefined || principal === undefined) return err(await unauthenticated(context));
  return ok({ ...tenanted, tenant, principal });
}

/**
 * The `401` of an admission without a JWT that checks out; on a path a
 * manifest declares as an OAuth resource with `resource_metadata` of the
 * tenant of the host, as the client finds it there (RFC 9728, an answer of
 * the authorisation server).
 */
async function unauthenticated(context: IOperationsContext): Promise<IRequestError> {
  const found = await attempt(() => tenantOfAddress(context, { isBeingDeleted: false }));
  const tenant = found.isOk && found.value.isOk ? found.value.value : undefined;
  const challenge =
    tenant === undefined
      ? undefined
      : resourceMetadataChallengeOf({ ...context, tenant }, { path: context.url.pathname });
  return {
    code: "unauthenticated",
    detail: "A valid credential is required.",
    ...(challenge === undefined ? {} : { headers: { "www-authenticate": challenge } }),
  };
}
