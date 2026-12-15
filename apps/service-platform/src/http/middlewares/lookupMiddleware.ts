import { FundusError } from "@fundusstack/core";
import type { Middleware } from "nitro/h3";
import { lookupCustomerServices } from "../../modules/registry/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { authenticateCredential } from "./authenticateCredential.ts";
import { hostTenantOf } from "./hostTenantOf.ts";

/** The header with which `service-gateway` asks for data it needs to route a request. */
const LOOKUP_HEADER = "x-fundus-lookup";

/** Credentials a lookup may carry: those of the call the gateway routes. */
const LOOKUP_SCHEMES: ReadonlySet<string> = new Set(["sessionCookie", "bearerToken", "oauthAccessToken"]);

/**
 * The lookups of `service-gateway`. The gateway sends the request it
 * received, without the body, with `X-Fundus-Lookup: customer-services`
 * and gets the customer services of the tenant of the host as
 * `{ services: [{ slug, url, certificateAuthority, status }] }`, by slug:
 * where to forward a call to `/api/x-<name>/…` and which certificate
 * authority to trust.
 *
 * The tenant comes from the host (`404` on any other), and the credential of
 * the call must be valid (`401`), because the header is no secret: a client
 * can send it through the gateway too, and must learn nothing it has no
 * sign-in for. It answers only `GET` (`405`) and only the lookup
 * `customer-services` (`400`). It runs as a Nitro middleware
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
  if (kind !== "customer-services") {
    throw new FundusError("invalid_request", `${kind} is not a lookup.`, { status: 400 });
  }
  const context = readRequestContext(event);
  const tenanted: RequestContext = { ...context, tenant: await hostTenantOf(context) };
  const principal = await authenticateCredential(tenanted, LOOKUP_SCHEMES);
  if (principal === undefined) {
    throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
  }
  return Response.json({ services: await lookupCustomerServices({ ...tenanted, principal }) });
};
