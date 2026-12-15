import { FundusError } from "@fundusstack/core";
import type { Middleware } from "nitro/h3";
import { lookupCustomerServices, lookupModules } from "../../modules/registry/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { authenticateCredential } from "./authenticateCredential.ts";
import { hostTenantOf } from "./hostTenantOf.ts";

/** The header with which `service-gateway` asks for data it needs to route a request. */
const LOOKUP_HEADER = "x-fundus-lookup";

/** Credentials a lookup may carry: those of the call the gateway routes. */
const LOOKUP_SCHEMES: ReadonlySet<string> = new Set(["sessionCookie", "bearerToken", "oauthAccessToken"]);

/**
 * The lookups the gateway may ask for, by the value of the header: each reads
 * what the gateway needs of the request's tenant (and, for the modules, of
 * its user) and the member of the answer that holds it.
 */
const LOOKUPS: Readonly<Record<string, (context: RequestContext) => Promise<object>>> = {
  "customer-services": async (context) => ({ services: await lookupCustomerServices(context) }),
  modules: lookupModules,
};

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
 *
 * The tenant comes from the host (`404` on any other), and the credential of
 * the call must be valid (`401`), because the header is no secret: a client
 * can send it through the gateway too, and must learn nothing it has no
 * sign-in for. It answers only `GET` (`405`) and only a lookup of the list
 * above (`400`). It runs as a Nitro middleware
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
  const lookup = Object.hasOwn(LOOKUPS, kind) ? LOOKUPS[kind] : undefined;
  if (lookup === undefined) {
    throw new FundusError("invalid_request", `${kind} is not a lookup.`, { status: 400 });
  }
  const context = readRequestContext(event);
  const tenanted: RequestContext = { ...context, tenant: await hostTenantOf(context) };
  const principal = await authenticateCredential(tenanted, LOOKUP_SCHEMES);
  if (principal === undefined) {
    throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
  }
  return Response.json(await lookup({ ...tenanted, principal }));
};
