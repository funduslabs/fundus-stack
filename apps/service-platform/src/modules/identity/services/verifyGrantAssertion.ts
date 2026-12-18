import { toHttpError } from "@fundusstack/server";
import { isUuid } from "@fundusstack/core";
import { createHash } from "node:crypto";
import { type JWTPayload, jwtVerify } from "jose";
import { clientAssertionAlgorithms } from "../../../constants/clientAssertionAlgorithms.ts";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GrantAssertionInput } from "../interfaces/GrantAssertionInput.ts";
import type { GrantAssertionSubject } from "../interfaces/GrantAssertionSubject.ts";
import { reserveAssertionId } from "../repositories/reserveAssertionId.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { tokenEndpointAudiencesOf } from "./tokenEndpointAudiencesOf.ts";

/** How far the clocks of a service and the platform may differ, in seconds. */
const TOLERANCE_SECONDS = 5;

/** Longest time an assertion may still be valid when it arrives, in seconds. */
const MAX_LIFETIME_SECONDS = 300;

/**
 * Verifies the assertion of a jwt-bearer grant (RFC 7523 §3): signed with a
 * key configured for the service, `iss` the service, `sub` the id of a user,
 * `aud` one string naming the platform, `exp` near, the `jti` never used
 * before, and `tenantId` the tenant of the host when the host has one. An
 * assertion without `tenantId` names the tenant of the host.
 *
 * @param context - The request.
 * @param input - The assertion and the service that presents it.
 * @returns The user and the tenant. Fails with `invalid_grant` when a check fails.
 */
export async function verifyGrantAssertion(
  context: RequestContext,
  input: GrantAssertionInput,
): Promise<GrantAssertionSubject> {
  const claims = await verifiedClaimsOf(context, input);
  const { aud, exp, jti, sub } = claims;
  const now = Math.floor(Date.now() / 1000);
  if (typeof aud !== "string" || !tokenEndpointAudiencesOf(context).includes(aud)) throw refused();
  if (exp === undefined || exp - now > MAX_LIFETIME_SECONDS + TOLERANCE_SECONDS) throw refused();
  if (typeof jti !== "string" || jti === "" || sub === undefined || !isUuid(sub)) throw refused();
  const tenantId = tenantOf(context, claims);
  const digest = createHash("sha256").update(jti, "utf8").digest("base64url");
  const isNew = await reserveAssertionId(context, {
    key: `grant:${input.service.slug}:${digest}`,
    ttlMs: (exp - now + TOLERANCE_SECONDS + 1) * 1000,
  });
  if (!isNew) throw refused();
  return { userId: sub, tenantId };
}

/** The claims of an assertion whose signature, `iss` and times hold. */
async function verifiedClaimsOf(context: RequestContext, input: GrantAssertionInput): Promise<JWTPayload> {
  const jwks = input.service.config.jwks;
  if (jwks === undefined) throw refused();
  try {
    const verified = await jwtVerify(
      input.assertion,
      createClientKeysResolver(context, { jwks, jwksUri: null }),
      {
        algorithms: [...clientAssertionAlgorithms],
        issuer: input.service.slug,
        clockTolerance: TOLERANCE_SECONDS,
        requiredClaims: ["sub", "aud", "exp", "jti"],
      },
    );
    return verified.payload;
  } catch {
    throw refused();
  }
}

/** The tenant the assertion names, which must be the host's when there is one. */
function tenantOf(context: RequestContext, claims: JWTPayload): string {
  const named = claims["tenantId"];
  const host = context.tenant?.id;
  if (named === undefined && host !== undefined) return host;
  if (typeof named !== "string" || !isUuid(named) || (host !== undefined && named !== host)) throw refused();
  return named;
}

/** The one answer to every assertion that is not accepted. */
function refused(): Error {
  return toHttpError(oauthError("invalid_grant", "The assertion is not valid for this service."));
}
