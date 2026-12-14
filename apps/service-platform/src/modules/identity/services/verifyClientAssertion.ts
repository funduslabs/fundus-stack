import { createHash } from "node:crypto";
import { type JWTPayload, jwtVerify } from "jose";
import { clientAssertionAlgorithms } from "../../../shared/clientKeys/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { VerifyClientAssertionInput } from "../interfaces/VerifyClientAssertionInput.ts";
import { reserveAssertionId } from "../repositories/reserveAssertionId.ts";
import { oauthError } from "./oauthError.ts";

/** How far the clocks of a client and the platform may differ, in seconds. */
const TOLERANCE_SECONDS = 5;

/** Longest time an assertion may still be valid when it arrives, in seconds. */
const MAX_LIFETIME_SECONDS = 300;

/**
 * Verifies a client assertion (RFC 7523 §3): signature, `iss` and `sub` are
 * the client, `aud` is one string naming the platform, `exp` is near, and
 * the `jti` was never used before.
 *
 * @param context - The request.
 * @param input - The assertion, its client and the accepted audiences.
 * @returns Nothing. Fails with `invalid_client` when a check fails.
 */
export async function verifyClientAssertion(
  context: RequestContext,
  input: VerifyClientAssertionInput,
): Promise<void> {
  const claims = await verifiedClaimsOf(context, input);
  const { aud, exp, jti } = claims;
  const now = Math.floor(Date.now() / 1000);
  if (typeof aud !== "string" || !input.audiences.includes(aud)) throw refused();
  if (exp === undefined || exp - now > MAX_LIFETIME_SECONDS + TOLERANCE_SECONDS) throw refused();
  if (typeof jti !== "string" || jti === "") throw refused();
  const digest = createHash("sha256").update(jti, "utf8").digest("base64url");
  const isNew = await reserveAssertionId(context, {
    key: `${input.tenantId}:${input.clientId}:${digest}`,
    ttlMs: (exp - now + TOLERANCE_SECONDS + 1) * 1000,
  });
  if (!isNew) throw refused();
}

/** The claims of an assertion whose signature, `iss`, `sub` and times hold. */
async function verifiedClaimsOf(
  context: RequestContext,
  input: VerifyClientAssertionInput,
): Promise<JWTPayload> {
  try {
    const verified = await jwtVerify(input.assertion, input.keys, {
      algorithms: [...clientAssertionAlgorithms],
      issuer: input.clientId,
      subject: input.clientId,
      clockTolerance: TOLERANCE_SECONDS,
      requiredClaims: ["aud", "exp", "jti"],
    });
    return verified.payload;
  } catch (error) {
    context.logger.info("client assertion refused", {
      clientId: input.clientId,
      reason: error instanceof Error ? error.name : "unknown",
    });
    throw refused();
  }
}

/** The one answer to every failed client authentication. */
function refused(): Error {
  return oauthError("invalid_client", "Client authentication failed.");
}
