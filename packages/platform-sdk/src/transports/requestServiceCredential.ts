import { FundusError } from "@fundusstack/core";
import { readTokenClaims } from "../http/readTokenClaims.ts";
import type { CredentialRequestInput } from "../interfaces/CredentialRequestInput.ts";
import type { IssuedCredential } from "../interfaces/IssuedCredential.ts";
import { formEncode } from "./formEncode.ts";
import { signClientAssertion } from "./signClientAssertion.ts";
import { toCredentialError } from "./toCredentialError.ts";

/** The `client_assertion_type` of `private_key_jwt` (RFC 7523 §2.2). */
const JWT_BEARER_ASSERTION = "urn:ietf:params:oauth:client-assertion-type:jwt-bearer";

/**
 * Requests a JWT of a service at the token endpoint (policy § 9.7): the
 * grant as given, the service authenticated as its own service account with
 * `client_secret_basic` or `private_key_jwt` (§ 9.7 (4)). A JWT for another
 * tenant than the one expected is refused.
 */
export async function requestServiceCredential(input: CredentialRequestInput): Promise<IssuedCredential> {
  const { authentication } = input;
  const assertion =
    "privateKey" in authentication
      ? {
          client_assertion_type: JWT_BEARER_ASSERTION,
          client_assertion: await signClientAssertion({
            serviceSlug: input.serviceSlug,
            tokenEndpoint: input.tokenEndpoint,
            privateKey: authentication.privateKey,
            ...(authentication.keyId === undefined ? {} : { keyId: authentication.keyId }),
          }),
        }
      : {};
  const basic =
    "clientSecret" in authentication
      ? {
          authorization: `Basic ${btoa(`${formEncode(input.serviceSlug)}:${formEncode(authentication.clientSecret)}`)}`,
        }
      : {};
  const { data, error, response } = await input.api.POST("/api/platform/v1/auth/oauth/token", {
    body: { ...input.grant, ...assertion },
    bodySerializer: (body) =>
      new URLSearchParams(
        Object.entries(body).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
      ).toString(),
    headers: { ...basic, "content-type": "application/x-www-form-urlencoded" },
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
