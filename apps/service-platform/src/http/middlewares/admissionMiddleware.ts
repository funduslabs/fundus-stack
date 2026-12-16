import { FundusError } from "@fundusstack/core";
import type { Middleware } from "nitro/h3";
import type { Principal } from "../../modules/identity/index.ts";
import { isProductEnabled, mintProductJwt } from "../../modules/registry/index.ts";
import { resourceMetadataChallengeOf } from "../../modules/oauth/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../shared/products/index.ts";
import { enforceRateLimit } from "../../shared/rateLimits/index.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { admitCustomerService } from "./admitCustomerService.ts";
import { authenticateCredential } from "./authenticateCredential.ts";
import { hostTenantOf } from "./hostTenantOf.ts";

/** The header with which `service-gateway` asks whether it may forward a request. */
const ADMISSION_HEADER = "x-fundus-admission";

/** `/api/<slug>` and what follows it. */
const PRODUCT_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** Credentials a call to a product may carry. */
const PRODUCT_SCHEMES: ReadonlySet<string> = new Set(["sessionCookie", "bearerToken", "oauthAccessToken"]);

/**
 * The admission of a call to a product, for `service-gateway`. The gateway
 * sends the request it received (same method, host, path, query, cookies
 * and headers, but no body) with the header `X-Fundus-Admission: 1` and
 * forwards the original itself when the answer is `200`; every other
 * answer is the answer to the client.
 *
 * It resolves the tenant from the host (`404` elsewhere), authenticates the
 * session cookie, the access token of a service account issued for this
 * product or an OAuth access token of a grant for this product (`401`, with `resource_metadata` on a path a
 * manifest declares as an OAuth resource), refuses unknown products and
 * products that are not enabled for the tenant (`404`, the same answer),
 * applies the product's rate limits per tenant and per credential
 * (`429`), checks that the product is available (`503`) and mints the
 * product JWT. It checks no permission: the product does that itself.
 *
 * The answer names the product's address (`base`), the path below it with the
 * query (`path`) and the product JWT (`token`), which the
 * gateway sends as the bearer token. Every other request, a request for a
 * path outside `/api/<slug>/` and one without the header included, goes
 * on to the routes. It runs as a Nitro middleware
 * (`src/middleware/05.admission.ts`), after request id, access log and
 * error hand-over.
 *
 * A customer service (`x-<name>`) of the tenant is admitted the same way
 * (`admitCustomerService`), without the rate limits of a product; the
 * answer also names its tenant and the authority of its server certificate.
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
  const tenant = await hostTenantOf(context);
  const tenanted: RequestContext = { ...context, tenant };
  const principal = await authenticateCredential(tenanted, PRODUCT_SCHEMES, slug);
  const credential = principal?.credential;
  if (principal === undefined || (credential?.type === "oauthAccessToken" && credential.product !== slug)) {
    const challenge = resourceMetadataChallengeOf(tenanted, { path: context.url.pathname });
    throw new FundusError("unauthenticated", "A valid credential is required.", {
      status: 401,
      details: challenge === undefined ? {} : { headers: { "www-authenticate": challenge } },
    });
  }
  const caller: RequestContext = { ...tenanted, principal };
  if (slug.startsWith("x-")) {
    return admitCustomerService(caller, { slug, path: `${match?.[2] ?? "/"}${context.url.search}` });
  }
  const product = findRegisteredProduct(caller, slug);
  // A product that is not enabled for the tenant answers exactly like one that does not exist.
  if (product === undefined || !(await isProductEnabled(caller, { tenantId: tenant.id, product: slug }))) {
    throw new FundusError("not_found", `No product is called ${slug}.`, { status: 404 });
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
    key: `proxy:${slug}:credential:${credentialKeyOf(principal)}`,
    limit: product.config.rateLimits.perCredential,
    windowMs,
  });
  if (product.status !== "available") {
    throw new FundusError("product_unavailable", `${product.slug} cannot be reached right now.`, {
      status: 503,
    });
  }
  const token = await mintProductJwt(caller, { product: slug });
  return Response.json({
    base: product.config.origin,
    path: `${match?.[2] ?? "/"}${context.url.search}`,
    token,
  });
};

/** What identifies the credential of a principal for its rate limit. */
function credentialKeyOf(principal: Principal): string {
  const credential = principal.credential;
  return credential.type === "session"
    ? `session:${credential.sessionId}`
    : `${credential.type}:${credential.tokenId}`;
}
