import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { signPlatformJwt } from "../../../services/signPlatformJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IdTokenInput } from "../interfaces/IdTokenInput.ts";
import { userinfoClaimsOf } from "./userinfoClaimsOf.ts";

/** Lifetime of an ID token (`IdTokenClaims`). */
const ID_TOKEN_SECONDS = 300;

/**
 * Signs an ID token (OIDC Core §2) with the platform's current key:
 * issued by the tenant issuer for the application (`aud`, `azp`), naming
 * the user, `auth_time`, `amr`, the tenant, `nonce` after a code exchange
 * and the claims the scopes cover; valid five minutes.
 *
 * @param context - The request.
 * @param input - The grant, the user and the nonce.
 * @returns The ID token, or why it could not be signed.
 */
export async function signIdToken(
  context: RequestContext,
  input: IdTokenInput,
): Promise<IResult<string, RequestError>> {
  const { grant, user } = input;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const jwt = await signPlatformJwt(context, {
    claims: {
      iss: tenantIssuerOf(context, tenant.value),
      sub: user.id,
      aud: grant.applicationId,
      azp: grant.applicationId,
      auth_time: Math.floor(grant.authenticatedAt.getTime() / 1000),
      amr: [...grant.amr],
      tenantId: grant.tenantId,
      ...(input.nonce === null ? {} : { nonce: input.nonce }),
      ...userinfoClaimsOf({ user, claims: grant.claims }),
    },
    type: "JWT",
    lifetimeSeconds: ID_TOKEN_SECONDS,
  });
  return jwt.isOk ? ok(jwt.value.token) : jwt;
}
