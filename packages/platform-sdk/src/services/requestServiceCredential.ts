import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";
import { answerOf } from "./answerOf.ts";
import { readTokenClaims } from "./readTokenClaims.ts";
import type { ISignClientAssertionArgs } from "../interfaces/ISignClientAssertionArgs.ts";
import type { IRequestServiceCredentialArgs } from "../interfaces/IRequestServiceCredentialArgs.ts";
import type { IIssuedCredential } from "../interfaces/IIssuedCredential.ts";
import type { IJwtBearerGrant } from "../interfaces/IJwtBearerGrant.ts";
import type { components } from "../generated/v1.ts";
import { formEncode } from "./formEncode.ts";
import { signClientAssertion } from "./signClientAssertion.ts";
import { toCredentialError } from "./toCredentialError.ts";

/** The `client_assertion_type` of `private_key_jwt` (RFC 7523 §2.2). */
const JWT_BEARER_ASSERTION = "urn:ietf:params:oauth:client-assertion-type:jwt-bearer";

/**
 * Requests a JWT of a service at the token endpoint (policy § 9.7): the
 * grant as given, the service authenticated as its own service account with
 * `client_secret_basic` or `private_key_jwt` (§ 9.7 (4)), and for the
 * jwt-bearer grant the assertion for the user signed with the same key. A
 * JWT for another tenant than the one expected is refused.
 */
export async function requestServiceCredential(
  input: IRequestServiceCredentialArgs,
): Promise<IResult<IIssuedCredential, IApiError>> {
  const { authentication } = input;
  const keyed =
    "privateKey" in authentication
      ? {
          serviceSlug: input.serviceSlug,
          tokenEndpoint: input.tokenEndpoint,
          privateKey: authentication.privateKey,
          ...(authentication.keyId === undefined ? {} : { keyId: authentication.keyId }),
        }
      : undefined;
  const signed = keyed === undefined ? undefined : await signClientAssertion(keyed);
  if (signed !== undefined && !signed.isOk) return signed;
  const grant = await signedGrantOf(input, keyed);
  if (!grant.isOk) return grant;
  const assertion =
    signed === undefined
      ? {}
      : { client_assertion_type: JWT_BEARER_ASSERTION, client_assertion: signed.value };
  const basic =
    "clientSecret" in authentication
      ? {
          authorization: `Basic ${btoa(`${formEncode(input.serviceSlug)}:${formEncode(authentication.clientSecret)}`)}`,
        }
      : {};
  const answer = await answerOf(
    input.api.POST("/api/platform/v1/auth/oauth/token", {
      body: { ...grant.value, ...assertion },
      bodySerializer: (body) =>
        new URLSearchParams(
          Object.entries(body).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
        ).toString(),
      headers: { ...basic, "content-type": "application/x-www-form-urlencoded" },
    }),
  );
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (data === undefined) return err(toCredentialError(response, error));
  const claims = readTokenClaims(data.access_token);
  if (!claims.isOk) return claims;
  if (claims.value.tenantId !== input.tenantId) {
    return err(
      platformError(
        "unauthenticated",
        `The platform issued a credential for another tenant than ${input.tenantId}.`,
      ),
    );
  }
  return ok({
    credential: { token: data.access_token, issuer: claims.value.iss, tenantId: claims.value.tenantId },
    lifetime: data.expires_in * 1000,
  });
}

/**
 * The grant as it is sent: a jwt-bearer grant with the assertion for its
 * user, signed with the key of `private_key_jwt` (§ 9.7 (4)); every other
 * grant as it is.
 */
async function signedGrantOf(
  input: IRequestServiceCredentialArgs,
  keyed: ISignClientAssertionArgs | undefined,
): Promise<
  IResult<
    | Exclude<IRequestServiceCredentialArgs["grant"], IJwtBearerGrant>
    | components["schemas"]["JwtBearerRequest"],
    IApiError
  >
> {
  if (input.grant.grant_type !== "urn:ietf:params:oauth:grant-type:jwt-bearer") return ok(input.grant);
  if (keyed === undefined) {
    return err(platformError("bad_request", "The jwt-bearer grant needs private_key_jwt."));
  }
  const { userId, ...grant } = input.grant;
  const assertion = await signClientAssertion({ ...keyed, subject: userId, tenantId: input.tenantId });
  return assertion.isOk ? ok({ ...grant, assertion: assertion.value }) : assertion;
}
