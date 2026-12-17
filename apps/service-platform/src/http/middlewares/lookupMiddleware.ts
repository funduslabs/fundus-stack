import { FundusError } from "@fundusstack/core";
import { readBearerToken } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";
import { authenticateWayOutCaller } from "../../modules/identity/index.ts";
import { lookupCustomerServices, lookupModules } from "../../modules/registry/index.ts";
import { findTenantByHost, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { authenticateCredential } from "./authenticateCredential.ts";
import { hostTenantOf } from "./hostTenantOf.ts";
import { isOperatorHost } from "../../shared/isOperatorHost.ts";

/** The header with which `service-gateway` asks for data it needs to route a request. */
const LOOKUP_HEADER = "x-fundus-lookup";

/** With it, a request is the gateway's own: the gateway removes it, like the lookup header, from every client request. */
const ADMISSION_HEADER = "x-fundus-admission";

/** The credential a lookup carries: the platform JWT the gateway got for the caller of the call it routes. */
const LOOKUP_SCHEMES: ReadonlySet<string> = new Set(["productJwt"]);

/**
 * The lookups the gateway may ask for, by the value of the header: each reads
 * what the gateway needs of the request's tenant (and, for the modules, of
 * its user) and the member of the answer that holds it.
 */
const LOOKUPS: Readonly<Record<string, (context: RequestContext) => Promise<object>>> = {
  "customer-services": async (context) => ({ services: await lookupCustomerServices(context) }),
  modules: lookupModules,
};

/** The lookup of the way out: it names no tenant by its host, but by the JWT of the calling service. */
const WAY_OUT_LOOKUP = "way-out";

/** The lookup of the address: what the host of a request is, before any credential is read. */
const ADDRESS_LOOKUP = "address";

/**
 * Whether the gateway passes the requests to a tenant's address on, by the
 * status of the tenant: an active one is served; a suspended one, also one
 * marked for deletion, answers `403`; one being deleted still answers the
 * services that confirm the deletion, so the platform decides there. A
 * tenant that is still being set up has no address yet.
 */
const ADDRESS_ACCESS: Readonly<Record<Tenant["status"], "served" | "suspended" | undefined>> = {
  setting_up: undefined,
  active: "served",
  suspended: "suspended",
  deletion_due: "suspended",
  being_deleted: "served",
};

/** The lookup of the address: the operator address, a tenant's address or `404`. */
async function lookupAddress(context: RequestContext): Promise<Response> {
  const host = context.url.host.toLowerCase();
  if (isOperatorHost(context.config, host)) return Response.json({ address: "operator" });
  const tenant = await findTenantByHost(context, { host });
  const access = tenant === undefined ? undefined : ADDRESS_ACCESS[tenant.status];
  if (tenant === undefined || access === undefined) {
    throw new FundusError("not_found", `${context.url.hostname} is no address of this installation.`, {
      status: 404,
    });
  }
  return Response.json({ address: "tenant", tenantId: tenant.id, isSuspended: access === "suspended" });
}

/** The lookup of the way out: the tenant of the service's JWT, `401` for any other credential. */
async function lookupWayOutCaller(context: RequestContext, request: Request): Promise<Response> {
  const token = readBearerToken(request);
  const caller = token === undefined ? undefined : await authenticateWayOutCaller(context, token);
  if (caller === undefined) {
    throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
  }
  return Response.json(caller);
}

/**
 * The lookups of `service-gateway`. The gateway sends the request it
 * received, without the body, with `X-Fundus-Lookup: <kind>` and gets what
 * it needs to route that request:
 *
 * - `customer-services`: `{ services: [{ slug, url, certificateAuthority, status }] }`
 *   of the tenant of the host, by slug: where to forward a call to
 *   `/api/x-<name>/…` and which certificate authority to trust.
 * - `modules`: `{ modules: [{ slug, source, url }], localModules: [{ slug, url }] }`:
 *   the modules of the tenant in the order of the module list with the
 *   address of each module's server (for the module proxy), and the active
 *   local modules of the caller, if they hold `platform.develop_modules` (for
 *   the Content Security Policy of the host page).
 * - `way-out`: `{ tenantId }` of the JWT (`aud` `gateway`) with which a
 *   service calls the way out; `401` for anything else. Only with
 *   `X-Fundus-Admission: 1`; the host does not matter.
 * - `address`: what the host of the request is, before any credential is
 *   read: `{ address: "operator" }` for the operator address (while
 *   operators are configured), `{ address: "tenant", tenantId, isSuspended }`
 *   for the stored address of a tenant that is served or suspended
 *   (`ADDRESS_ACCESS`), `404` for any other host. Only with
 *   `X-Fundus-Admission: 1`; it needs no credential, as every host answers
 *   the same through the gateway.
 *
 * The tenant of the other lookups comes from the host (`404` on any other), and the platform JWT
 * the gateway got for the caller of the call it routes must be valid (`401`; no cookie and no
 * opaque token is read here, policy § 9.5 (3)): the headers are no secret, and whoever
 * reaches this service must learn nothing they have no sign-in for. The
 * gateway removes both from every request of a client. It answers only `GET`
 * (`405`) and only a lookup of the list above (`400`). It runs as a Nitro
 * middleware
 * (`src/middleware/06.lookup.ts`); every request without the header goes on
 * to the routes.
 */
export const lookupMiddleware: Middleware = async (event, next) => {
  const kind = event.req.headers.get(LOOKUP_HEADER);
  if (kind === null) return next();
  if (event.req.method !== "GET") {
    throw new FundusError("method_not_allowed", `${event.req.method} is not allowed here.`, {
      status: 405,
      details: { headers: { allow: "GET" } },
    });
  }
  const context = readRequestContext(event);
  const isGatewayOwn = event.req.headers.get(ADMISSION_HEADER) === "1";
  if (kind === WAY_OUT_LOOKUP && isGatewayOwn) return lookupWayOutCaller(context, event.req);
  if (kind === ADDRESS_LOOKUP && isGatewayOwn) return lookupAddress(context);
  const lookup = Object.hasOwn(LOOKUPS, kind) ? LOOKUPS[kind] : undefined;
  if (lookup === undefined) {
    throw new FundusError("invalid_request", `${kind} is not a lookup.`, { status: 400 });
  }
  const tenanted: RequestContext = { ...context, tenant: await hostTenantOf(context) };
  const principal = await authenticateCredential(tenanted, LOOKUP_SCHEMES);
  if (principal === undefined) {
    throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
  }
  return Response.json(await lookup({ ...tenanted, principal }));
};
