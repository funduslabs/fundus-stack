import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";
import { answerOf } from "./answerOf.ts";
import { readTokenClaims } from "./readTokenClaims.ts";
import type { ISignClientAssertionArgs } from "../interfaces/ISignClientAssertionArgs.ts";
import type { IRequestServiceCredentialArgs } from "../interfaces/IRequestServiceCredentialArgs.ts";
import type { IIssuedCredential } from "../interfaces/IIssuedCredential.ts";
import type { IJwtBearerGrant } from "../interfaces/IJwtBearerGrant.ts";
import type { components } from "../../../generated/v1.ts";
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
 *
 * @param input - The token endpoint, the grant, the service's key and secret, and the tenant the JWT must be for.
 * @returns The issued credential, or the error of the token request, such as `unauthenticated` for another tenant.
 */
export async function requestServiceCredential(
  input: IRequestServiceCredentialArgs,
): Promise<IResult<IIssuedCredential, IApiError>> {
  const keyed = keyedOf(input);
  const assertion = await clientAssertionOf(keyed);
  if (!assertion.isOk) return assertion;
  const grant = await signedGrantOf(input, keyed);
  if (!grant.isOk) return grant;
  const answer = await answerOf(
    input.api.POST("/api/platform/v1/auth/oauth/token", {
      body: { ...grant.value, ...assertion.value },
      bodySerializer: (body) =>
        new URLSearchParams(
          Object.entries(body).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
        ).toString(),
      headers: { ...basicAuthorizationOf(input), "content-type": "application/x-www-form-urlencoded" },
    }),
  );
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (data === undefined) return err(toCredentialError(response, error));
  return toIssuedCredential(data, input.tenantId);
}

/** The arguments of a client assertion with the key of `private_key_jwt`; `undefined` for a client secret. */
function keyedOf(input: IRequestServiceCredentialArgs): ISignClientAssertionArgs | undefined {
  const { authentication } = input;
  if (!("privateKey" in authentication)) return undefined;
  return {
    serviceSlug: input.serviceSlug,
    tokenEndpoint: input.tokenEndpoint,
    privateKey: authentication.privateKey,
    ...(authentication.keyId === undefined ? {} : { keyId: authentication.keyId }),
  };
}

/** The client assertion parameters of `private_key_jwt`, signed; none for a client secret. */
async function clientAssertionOf(
  keyed: ISignClientAssertionArgs | undefined,
): Promise<
  IResult<{ readonly client_assertion_type?: string; readonly client_assertion?: string }, IApiError>
> {
  if (keyed === undefined) return ok({});
  const signed = await signClientAssertion(keyed);
  if (!signed.isOk) return signed;
  return ok({ client_assertion_type: JWT_BEARER_ASSERTION, client_assertion: signed.value });
}

/** The `Authorization: Basic` header of `client_secret_basic`; none for a private key. */
function basicAuthorizationOf(input: IRequestServiceCredentialArgs): { readonly authorization?: string } {
  const { authentication } = input;
  if (!("clientSecret" in authentication)) return {};
  return {
    authorization: `Basic ${btoa(`${formEncode(input.serviceSlug)}:${formEncode(authentication.clientSecret)}`)}`,
  };
}

/** The issued JWT and its lifetime; refused when it belongs to another tenant than `tenantId`. */
function toIssuedCredential(
  data: { readonly access_token: string; readonly expires_in: number },
  tenantId: string,
): IResult<IIssuedCredential, IApiError> {
  const claims = readTokenClaims(data.access_token);
  if (!claims.isOk) return claims;
  if (claims.value.tenantId !== tenantId) {
    return err(
      platformError(
        "unauthenticated",
        `The platform issued a credential for another tenant than ${tenantId}.`,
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
