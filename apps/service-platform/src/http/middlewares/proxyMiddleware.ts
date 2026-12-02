import { FundusError } from "@funduslabs/core";
import { isNormalizedPath } from "@funduslabs/manifest";
import type { Middleware } from "nitro/h3";
import type { Principal } from "../../modules/identity/index.ts";
import { authorizeProductCall, forwardToProduct, mintProductJwt } from "../../modules/registry/index.ts";
import { resourceMetadataChallengeOf } from "../../modules/oauth/index.ts";
import { findSingleTenant, findTenantBySlug, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../shared/products/index.ts";
import { enforceRateLimit } from "../../shared/rateLimits/index.ts";
import { rawPathOf } from "../rawPathOf.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { authenticateCredential } from "./authenticateCredential.ts";
import { classifyHost } from "./classifyHost.ts";

/** `/api/<slug>` and what follows it. */
const PROXY_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** Credentials the proxy accepts (ADR G-0011 §6.6.2, ADR G-0012 §7.6). */
const PROXY_SCHEMES: ReadonlySet<string> = new Set(["sessionCookie", "bearerToken", "oauthAccessToken"]);

/**
 * The proxy for `/api/<slug>/…` of every product but the platform (ADR
 * G-0011 §6.6): refuses a request whose path, as the client sent it, is
 * not in normalized form when it names a product before or after parsing
 * (`400`, ADR G-0016 §6.1.7), resolves the tenant from the host (`404` elsewhere),
 * authenticates the session cookie, personal access token, API token or
 * an OAuth access token of a grant for this product (`401`, with
 * `resource_metadata` on a path a manifest declares as an OAuth resource),
 * refuses unknown products (`404`), applies the product's rate
 * limits per tenant and per credential (`429`), checks availability,
 * license, `<namespace>.use` and the route permission (`503`, `403`),
 * mints the product JWT and forwards the request with the trace context
 * and request id. The access log, outside, records it like any request.
 * Every other request, `/api/platform/…` included, goes on to the routes,
 * which answer `404` for an unknown path and `405` for another method of a
 * known one. It runs as a Nitro middleware (`src/middleware/04.proxy.ts`),
 * after request id, access log and error hand-over: as a route matching
 * `/api/<slug>/**` with every method, the router would hand it the
 * requests of a known platform path with another method, and the `405`
 * would be lost.
 */
export const proxyMiddleware: Middleware = async (event, next) => {
  const rawPath = rawPathOf(event);
  const match = PROXY_PATH.exec(event.url.pathname);
  const slug = match?.[1];
  const rawSlug = PROXY_PATH.exec(rawPath)?.[1];
  const proxied = (candidate: string | undefined): boolean =>
    candidate !== undefined && candidate !== "platform";
  if ((proxied(slug) || proxied(rawSlug)) && !isNormalizedPath(rawPath)) {
    throw new FundusError("invalid_request", "The path is not in normalized form.", { status: 400 });
  }
  if (slug === undefined || slug === "platform") return next();
  const path = match?.[2] ?? "/";
  const context = readRequestContext(event);
  const tenant = await proxyTenantOf(context);
  const tenanted: RequestContext = { ...context, tenant };
  const principal = await authenticateCredential(tenanted, PROXY_SCHEMES);
  const credential = principal?.credential;
  if (principal === undefined || (credential?.type === "oauthAccessToken" && credential.product !== slug)) {
    const challenge = resourceMetadataChallengeOf(tenanted, { path: context.url.pathname });
    throw new FundusError("unauthenticated", "A valid credential is required.", {
      status: 401,
      details: challenge === undefined ? {} : { headers: { "www-authenticate": challenge } },
    });
  }
  const caller: RequestContext = { ...tenanted, principal };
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
  const call = { product, method: context.request.method, path };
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
