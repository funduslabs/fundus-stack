import { FundusError } from "@fundusstack/core";
import { readTokenClaims } from "../http/readTokenClaims.ts";
import type { CredentialRequestInput } from "../interfaces/CredentialRequestInput.ts";
import type { IssuedCredential } from "../interfaces/IssuedCredential.ts";
import { formEncode } from "./formEncode.ts";
import { toCredentialError } from "./toCredentialError.ts";

/** A tenant id as the platform creates it. */
const TENANT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/**
 * Requests a product credential for one tenant with the client credentials
 * grant (ADR G-0012 §5.2): `client_secret_basic` with the product slug and
 * secret, the tenant named as `resource=urn:fundus:tenant:<id>`. A token
 * for another tenant than the one requested is refused.
 */
export async function requestProductCredential(input: CredentialRequestInput): Promise<IssuedCredential> {
  if (!TENANT_ID.test(input.tenantId)) {
    throw new FundusError("bad_request", `${input.tenantId} is not a tenant id.`);
  }
  const { data, error, response } = await input.api.POST("/api/platform/v1/auth/oauth/token", {
    body: { grant_type: "client_credentials", resource: `urn:fundus:tenant:${input.tenantId}` },
    bodySerializer: (body) => new URLSearchParams(body).toString(),
    headers: {
      authorization: `Basic ${btoa(`${formEncode(input.productSlug)}:${formEncode(input.clientSecret)}`)}`,
      "content-type": "application/x-www-form-urlencoded",
    },
  });
  if (data === undefined) throw toCredentialError(response, error);
  const claims = readTokenClaims(data.access_token);
  if (claims.tenantId !== input.tenantId) {
    throw new FundusError(
      "unauthenticated",
      `The platform issued a credential for another tenant than ${input.tenantId}.`,
    );
  }
  return {
    credential: { token: data.access_token, issuer: claims.iss, tenantId: claims.tenantId },
    lifetime: data.expires_in * 1000,
  };
}
