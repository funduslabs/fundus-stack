import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { signPlatformJwt } from "../../../shared/signing/index.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import { readTenantLicense } from "../../registry/index.ts";
import { findTenantById } from "../../tenancy/index.ts";
import type { IssueTokenInput } from "../interfaces/IssueTokenInput.ts";
import type { ProductCredentialToken } from "../interfaces/ProductCredentialToken.ts";
import { oauthError } from "./oauthError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { secretMatches } from "./secretMatches.ts";

/** Lifetime of a product credential (`ProductCredentialClaims`). */
const PRODUCT_CREDENTIAL_SECONDS = 300;

/** `urn:fundus:tenant:<tenantId>`. */
const TENANT_RESOURCE = /^urn:fundus:tenant:(.+)$/u;

/**
 * The token endpoint's client credentials grant (ADR G-0012 §5.2): a
 * product authenticates with its slug and the secret configured for it
 * (`401` `invalid_client` otherwise) and names the tenant in `resource`
 * (on a tenant host it defaults to that tenant, another one is
 * `invalid_target`; the base host needs it). The tenant must exist and
 * hold a license of the product in any status, else `invalid_target`. The
 * credential is a JWT with `aud: platform`, `sub: product:<slug>`, the
 * tenant and `client_id`, valid five minutes. A suspended tenant is
 * `invalid_target` too. The other grants come with
 * the authorization server (`501` until then).
 */
export async function issueProductCredential(
  context: RequestContext,
  input: IssueTokenInput,
): Promise<ProductCredentialToken> {
  const { body } = input;
  if (body.grant_type !== "client_credentials") {
    throw new FundusError("not_implemented", `The grant ${body.grant_type} is not available yet.`, {
      status: 501,
    });
  }
  const client = readClientAuthentication(context, body);
  const product = client === undefined ? undefined : findRegisteredProduct(context, client.clientId);
  const expected = product?.config.secret;
  if (client === undefined || product === undefined || expected === undefined) {
    throw oauthError("invalid_client", "Client authentication failed.");
  }
  if (!secretMatches({ presented: client.secret, expected })) {
    throw oauthError("invalid_client", "Client authentication failed.");
  }
  const named = body.resource === undefined ? undefined : TENANT_RESOURCE.exec(body.resource)?.[1];
  if (context.tenant !== undefined && named !== undefined && named !== context.tenant.id) {
    throw oauthError("invalid_target", "resource names another tenant than the host.");
  }
  const tenantId = named ?? context.tenant?.id;
  if (tenantId === undefined) throw oauthError("invalid_request", "resource must name the tenant here.");
  const tenant = await findTenantById(context, { tenantId });
  const license =
    tenant === undefined ? undefined : await readTenantLicense(context, { tenantId, product: product.slug });
  if (tenant?.status !== "active" || license === undefined) {
    throw oauthError("invalid_target", "no license of this product for the tenant");
  }
  const jwt = await signPlatformJwt(context, {
    claims: {
      iss: tenantIssuerOf(context, tenant),
      aud: "platform",
      sub: `product:${product.slug}`,
      principalType: "product",
      tenantId,
      client_id: product.slug,
    },
    type: "at+jwt",
    lifetimeSeconds: PRODUCT_CREDENTIAL_SECONDS,
  });
  return { access_token: jwt.token, token_type: "Bearer", expires_in: PRODUCT_CREDENTIAL_SECONDS };
}
