import { attempt, err, type IResult, isUuid, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { createHash } from "node:crypto";
import { type JWTPayload, jwtVerify } from "jose";
import { CLIENT_ASSERTION_ALGORITHMS } from "../../../constants/CLIENT_ASSERTION_ALGORITHMS.ts";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IVerifyGrantAssertionArgs } from "../interfaces/IVerifyGrantAssertionArgs.ts";
import type { IGrantAssertionSubject } from "../interfaces/IGrantAssertionSubject.ts";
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
 * @returns The user and the tenant, or `invalid_grant` when a check fails.
 */
export async function verifyGrantAssertion(
  context: IRequestContext,
  input: IVerifyGrantAssertionArgs,
): Promise<IResult<IGrantAssertionSubject, IRequestError>> {
  const verified = await verifiedClaimsOf(context, input);
  if (!verified.isOk) return verified;
  const claims = verified.value;
  const { aud, exp, jti, sub } = claims;
  const now = Math.floor(Date.now() / 1000);
  if (!isPlatformAudience(context, aud)) return err(refused());
  if (exp === undefined || exp - now > MAX_LIFETIME_SECONDS + TOLERANCE_SECONDS) return err(refused());
  if (!isAssertionId(jti) || sub === undefined || !isUuid(sub)) return err(refused());
  const tenantId = tenantOf(context, claims);
  if (tenantId === undefined) return err(refused());
  const digest = createHash("sha256").update(jti, "utf8").digest("base64url");
  const isNew = await reserveAssertionId({
    key: `grant:${input.service.slug}:${digest}`,
    ttlMs: (exp - now + TOLERANCE_SECONDS + 1) * 1000,
  });
  return isNew ? ok({ userId: sub, tenantId }) : err(refused());
}

/** The claims of an assertion whose signature, `iss` and times hold. */
async function verifiedClaimsOf(
  context: IRequestContext,
  input: IVerifyGrantAssertionArgs,
): Promise<IResult<JWTPayload, IRequestError>> {
  const jwks = input.service.config.jwks;
  if (jwks === undefined) return err(refused());
  const verified = await attempt(() =>
    jwtVerify(input.assertion, createClientKeysResolver(context, { jwks, jwksUri: null }), {
      algorithms: [...CLIENT_ASSERTION_ALGORITHMS],
      issuer: input.service.slug,
      clockTolerance: TOLERANCE_SECONDS,
      requiredClaims: ["sub", "aud", "exp", "jti"],
    }),
  );
  return verified.isOk ? ok(verified.value.payload) : err(refused());
}

/** Whether `aud` is one string naming the token endpoint of the platform. */
function isPlatformAudience(context: IRequestContext, aud: JWTPayload["aud"]): boolean {
  return typeof aud === "string" && tokenEndpointAudiencesOf(context).includes(aud);
}

/** Whether `jti` is a non-empty string. */
function isAssertionId(jti: unknown): jti is string {
  return typeof jti === "string" && jti !== "";
}

/** The tenant the assertion names, which must be the host's when there is one; `undefined` otherwise. */
function tenantOf(context: IRequestContext, claims: JWTPayload): string | undefined {
  const named = claims["tenantId"];
  const host = context.tenant?.id;
  if (named === undefined && host !== undefined) return host;
  if (typeof named !== "string" || !isUuid(named) || (host !== undefined && named !== host)) return undefined;
  return named;
}

/** The one answer to every assertion that is not accepted. */
function refused(): IRequestError {
  return oauthError("invalid_grant", "The assertion is not valid for this service.");
}
