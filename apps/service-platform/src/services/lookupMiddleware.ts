import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  readBearerToken,
  type IRequestError,
  toHttpError,
  WAY_OUT_HEADERS,
} from "@fundusstack/server-sdk/http";
import type { H3Event, Middleware } from "nitro/h3";
import { lookupCustomerServices } from "./lookupCustomerServices.ts";
import { lookupWayOutCustomerService } from "./lookupWayOutCustomerService.ts";
import { findTenantByHost } from "../repositories/findTenantByHost.ts";
import type { ITenant } from "../interfaces/ITenant.ts";
import type { IOperationsContext } from "../interfaces/IOperationsContext.ts";
import { readOperationsContext } from "./readOperationsContext.ts";
import { authenticateJwtCaller } from "./authenticateJwtCaller.ts";
import { endedDemoOf } from "./endedDemoOf.ts";
import { isOperatorHost } from "./isOperatorHost.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/** The header with which `service-gateway` asks for data it needs to route a request. */
const LOOKUP_HEADER = "x-fundus-lookup";

/** With it, a request is the gateway's own: the gateway removes it, like the lookup header, from every client request. */
const ADMISSION_HEADER = "x-fundus-admission";

/**
 * The lookups the gateway may ask for, by the value of the header: each reads
 * what the gateway needs of the request's tenant (and, for the modules, of
 * its user) and the member of the answer that holds it.
 */
const LOOKUPS: Readonly<
  Record<string, (context: IOperationsContext) => Promise<IResult<object, IRequestError>>>
> = {
  "customer-services": async (context) => {
    const services = await lookupCustomerServices(context);
    return services.isOk ? ok({ services: services.value }) : services;
  },
  modules: (context) => context.httpOperations.lookupModules(context),
  "module-checks": (context) => context.httpOperations.lookupModuleChecks(context),
} as const;

/** The lookup of the way out: it names no tenant by its host, but by the JWT of the calling service. */
const WAY_OUT_LOOKUP = "way-out";

/** The lookup of the address: what the host of a request is, before any credential is read. */
const ADDRESS_LOOKUP = "address";

/** The lookup of the hosts of all service addresses, which the gateway keeps, so that no request waits for it. */
const SERVICE_ADDRESSES_LOOKUP = "service-addresses";

/**
 * Whether the gateway passes the requests to a tenant's address on, by the
 * status of the tenant: an active one is served; a suspended one, also one
 * marked for deletion, answers `403`; one being deleted still answers the
 * services that confirm the deletion, so the platform decides there. A
 * tenant that is still being set up has no address yet.
 */
const ADDRESS_ACCESS: Readonly<Record<ITenant["status"], "served" | "suspended" | undefined>> = {
  setting_up: undefined,
  active: "served",
  suspended: "suspended",
  deletion_due: "suspended",
  being_deleted: "served",
} as const;

/**
 * The lookup of the address: the operator address, a service address, a
 * tenant's address or `404`. The configuration comes before the tenants, so a
 * tenant that had the host before it became a service address is not reached.
 */
async function lookupAddress(context: IOperationsContext): Promise<IResult<Response, IRequestError>> {
  const host = context.url.host.toLowerCase();
  if (isOperatorHost(usePlatformConfig(), host)) return ok(Response.json({ address: "operator" }));
  const service = usePlatformConfig().serviceAddresses.find((candidate) => candidate.host === host);
  if (service !== undefined) {
    return ok(Response.json({ address: "service", slug: service.slug, url: service.url }));
  }
  const tenant = await findTenantByHost({ host });
  const access = tenant === undefined ? undefined : ADDRESS_ACCESS[tenant.status];
  if (tenant === undefined || access === undefined) {
    return err({ code: "not_found", detail: `${context.url.hostname} is no address of this installation.` });
  }
  const isSuspended = access === "suspended";
  const endedDemo = endedDemoOf(tenant);
  return ok(Response.json({ address: "tenant", tenantId: tenant.id, isSuspended, endedDemo }));
}

/**
 * The lookup of the way out: the tenant of the service's JWT, `401` for any
 * other credential, and the customer service the call names, `404` when the
 * tenant has none of that slug.
 */
async function lookupWayOutCaller(
  context: IOperationsContext,
  request: Request,
): Promise<IResult<Response, IRequestError>> {
  const token = readBearerToken(request);
  const caller =
    token === undefined ? undefined : await context.httpOperations.authenticateWayOutCaller(context, token);
  if (caller === undefined)
    return err({ code: "unauthenticated", detail: "A valid credential is required." });
  const slug = request.headers.get(WAY_OUT_HEADERS.customerService);
  if (slug === null) return ok(Response.json(caller));
  const customerService = await lookupWayOutCustomerService(context, { tenantId: caller.tenantId, slug });
  return customerService.isOk
    ? ok(Response.json({ ...caller, customerService: customerService.value }))
    : customerService;
}

/**
 * The lookups of `service-gateway`. The gateway sends the request it
 * received, without the body, with `X-Fundus-Lookup: <kind>` and gets what
 * it needs to route that request:
 *
 * - `customer-services`: `{ services: [{ slug, url, certificateAuthority, status }] }`
 *   of the tenant of the caller, by slug: where to forward a call to
 *   `/api/x-<name>/…` and which certificate authority to trust.
 * - `modules`: `{ modules: [{ slug, source, url }], localModules: [{ slug, url }] }`:
 *   the modules of the tenant in the order of the module list with the
 *   address of each module's server (for the module proxy), and the active
 *   local modules of the caller, if they hold `platform.develop_modules` (for
 *   the Content Security Policy of the host page).
 * - `module-checks`: `{ modules: [{ slug, url }] }`: every customer module
 *   of the tenant, active or switched off, in the order of registration, so
 *   that the module proxy serves it to the administration for its checks;
 *   only for a user who holds `platform.manage_modules`, else `403`.
 * - `way-out`: `{ tenantId }` of the JWT (`aud` `gateway`) with which a
 *   service calls the way out; `401` for anything else. With
 *   `X-Fundus-Customer-Service: <slug>` also `customerService: { url,
 *   certificateAuthority }` of that customer service of the tenant, whose
 *   authority the gateway trusts for the call, or `404`. Only with
 *   `X-Fundus-Admission: 1`; the host does not matter.
 * - `address`: what the host of the request is, before any credential is
 *   read: `{ address: "operator" }` for the operator address (while
 *   operators are configured), `{ address: "service", slug, url }` for the
 *   address of a service (`platform.serviceAddresses`) with its slug and
 *   internal URL, `{ address: "tenant", tenantId, isSuspended }`
 *   for the stored address of a tenant that is served or suspended
 *   (`ADDRESS_ACCESS`), with `endedDemo: { locale, keptUntil?, contactUrl? }`
 *   for a demo that has ended (`endedDemoOf`), `404` for any other host. Only with
 *   `X-Fundus-Admission: 1`; it needs no credential, as every host answers
 *   the same through the gateway.
 * - `service-addresses`: `{ hosts }`, the host of every address of a service
 *   (`platform.serviceAddresses`). Only with `X-Fundus-Admission: 1`; the host
 *   of the request does not matter.
 *
 * The tenant of the other lookups comes from the platform JWT the gateway got for the caller of the call it
 * routes, never from the host, and that JWT must be valid and name a tenant (`401`; no cookie and no opaque
 * token is read here, policy § 9.5 (3)): the headers are no secret, and whoever reaches this service must
 * learn nothing they have no sign-in for. The gateway removes both from every request of a client. It
 * answers only `GET` (`405`) and only a lookup of the list above (`400`). It runs as a Nitro middleware
 * (`src/middleware/06.lookup.ts`); every request without the header goes on to the routes.
 *
 * @param event - The request event, with the lookup header and the gateway's JWT.
 * @param next - Hands every request without the header on to the routes.
 * @returns The lookup answer, the error answer, or what `next` returns.
 */
export const lookupMiddleware: Middleware = async (event, next) => {
  const kind = event.req.headers.get(LOOKUP_HEADER);
  if (kind === null) return next();
  const answer = await answerLookup(event, kind);
  return answer.isOk ? answer.value : toHttpError(answer.error);
};

/** The answer to the lookup `kind`. */
async function answerLookup(event: H3Event, kind: string): Promise<IResult<Response, IRequestError>> {
  if (event.req.method !== "GET") {
    return err({
      code: "method_not_allowed",
      detail: `${event.req.method} is not allowed here.`,
      headers: { allow: "GET" },
    });
  }
  const context = readOperationsContext(event);
  if (!context.isOk) return context;
  const isGatewayOwn = event.req.headers.get(ADMISSION_HEADER) === "1";
  if (kind === WAY_OUT_LOOKUP && isGatewayOwn) return lookupWayOutCaller(context.value, event.req);
  if (kind === ADDRESS_LOOKUP && isGatewayOwn) return lookupAddress(context.value);
  if (kind === SERVICE_ADDRESSES_LOOKUP && isGatewayOwn) {
    return ok(Response.json({ hosts: usePlatformConfig().serviceAddresses.map(({ host }) => host) }));
  }
  return answerCallerLookup(context.value, kind);
}

/** The answer to a lookup of `LOOKUPS` for the tenant and principal of the caller's platform JWT. */
async function answerCallerLookup(
  context: IOperationsContext,
  kind: string,
): Promise<IResult<Response, IRequestError>> {
  const lookup = Object.hasOwn(LOOKUPS, kind) ? LOOKUPS[kind] : undefined;
  if (lookup === undefined) return err({ code: "invalid_request", detail: `${kind} is not a lookup.` });
  const caller = await authenticateJwtCaller(context, { isBeingDeleted: false });
  if (!caller.isOk) return caller;
  const { tenant, principal } = caller.value;
  if (tenant === undefined)
    return err({ code: "unauthenticated", detail: "A valid credential is required." });
  const found = await lookup({ ...context, tenant, principal });
  return found.isOk ? ok(Response.json(found.value)) : found;
}
