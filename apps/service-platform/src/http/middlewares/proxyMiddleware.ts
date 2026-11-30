import { FundusError } from "@fundusstack/core";
import type { Principal } from "../../modules/identity/index.ts";
import { authorizeProductCall, forwardToProduct, mintProductJwt } from "../../modules/registry/index.ts";
import { findSingleTenant, findTenantBySlug, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../shared/products/index.ts";
import { enforceRateLimit } from "../../shared/rateLimits/index.ts";
import type { Middleware } from "../interfaces/Middleware.ts";
import { authenticateCredential } from "./authenticateCredential.ts";
import { classifyHost } from "./classifyHost.ts";

/** `/api/<slug>` and what follows it. */
const PROXY_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** Credentials the proxy accepts (ADR G-0011 §6.6.2); OAuth access tokens follow with the authorization server. */
const PROXY_SCHEMES: ReadonlySet<string> = new Set(["sessionCookie", "bearerToken"]);

/**
 * The proxy for `/api/<slug>/…` of every product but the platform (ADR
 * G-0011 §6.6): resolves the tenant from the host (`404` elsewhere),
 * authenticates the session cookie, personal access token or API token
 * (`401`), refuses unknown products (`404`), applies the product's rate
 * limits per tenant and per credential (`429`), checks availability,
 * license, `<namespace>.use` and the route permission (`503`, `403`),
 * mints the product JWT and forwards the request with the trace context
 * and request id. The access log, outside, records it like any request.
 */
export const proxyMiddleware: Middleware = async (context, next) => {
  const match = PROXY_PATH.exec(context.url.pathname);
  const slug = match?.[1];
  if (slug === undefined || slug === "platform") return next(context);
  const tenant = await proxyTenantOf(context);
  const principal = await authenticateCredential({ ...context, tenant }, PROXY_SCHEMES);
  if (principal === undefined) {
    throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
  }
  const caller: RequestContext = { ...context, tenant, principal };
  const product = findRegisteredProduct(caller, slug);
  if (product === undefined)
    throw new FundusError("not_found", `No product is called ${slug}.`, { status: 404 });
  const windowMs = caller.config.durations.rateLimitWindow;
  await enforceRateLimit(caller, {
    policy: "tenant",
    key: `proxy:${slug}:tenant:${tenant.id}`,
    limit: product.config.rateLimits.perTenant,
    windowMs,
  });
  await enforceRateLimit(caller, {
    policy: "credential",
    key: `proxy:${slug}:credential:${credentialKeyOf(principal)}`,
    limit: product.config.rateLimits.perCredential,
    windowMs,
  });
  const call = { product, method: context.request.method, path: match?.[2] ?? "/" };
  await authorizeProductCall(caller, call);
  return forwardToProduct(caller, { ...call, token: await mintProductJwt(caller, { product: slug }) });
};

/** The active tenant of a tenant host (or the one tenant in `single` mode); `404` on any other host. */
async function proxyTenantOf(context: RequestContext): Promise<Tenant> {
  const host = classifyHost(context.config, context.url.hostname);
  const tenant =
    host.kind === "tenant"
      ? await findTenantBySlug(context, { slug: host.slug })
      : host.kind === "single"
        ? await findSingleTenant(context)
        : undefined;
  if (tenant?.status !== "active") {
    throw new FundusError("not_found", `${context.url.pathname} is not served at ${context.url.hostname}.`, {
      status: 404,
    });
  }
  return tenant;
}

/** What identifies the credential of a principal for its rate limit. */
function credentialKeyOf(principal: Principal): string {
  const credential = principal.credential;
  return credential.type === "session"
    ? `session:${credential.sessionId}`
    : `${credential.type}:${credential.tokenId}`;
}
