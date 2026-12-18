import { attempt, err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { createHash } from "node:crypto";
import { type JWTPayload, jwtVerify } from "jose";
import { clientAssertionAlgorithms } from "../../../constants/clientAssertionAlgorithms.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { VerifyClientAssertionInput } from "../interfaces/VerifyClientAssertionInput.ts";
import { reserveAssertionId } from "../repositories/reserveAssertionId.ts";
import { invalidClientError } from "./invalidClientError.ts";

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
 * @returns Nothing, or `invalid_client` when a check fails.
 */
export async function verifyClientAssertion(
  context: RequestContext,
  input: VerifyClientAssertionInput,
): Promise<IResult<void, RequestError>> {
  const verified = await verifiedClaimsOf(input);
  if (!verified.isOk) return verified;
  const { aud, exp, jti } = verified.value;
  const now = Math.floor(Date.now() / 1000);
  if (typeof aud !== "string" || !input.audiences.includes(aud)) return err(invalidClientError());
  if (exp === undefined || exp - now > MAX_LIFETIME_SECONDS + TOLERANCE_SECONDS)
    return err(invalidClientError());
  if (typeof jti !== "string" || jti === "") return err(invalidClientError());
  const digest = createHash("sha256").update(jti, "utf8").digest("base64url");
  const isNew = await reserveAssertionId(context, {
    key: `${input.tenantId}:${input.clientId}:${digest}`,
    ttlMs: (exp - now + TOLERANCE_SECONDS + 1) * 1000,
  });
  return isNew ? ok(undefined) : err(invalidClientError());
}

/** The claims of an assertion whose signature, `iss`, `sub` and times hold. */
async function verifiedClaimsOf(
  input: VerifyClientAssertionInput,
): Promise<IResult<JWTPayload, RequestError>> {
  const verified = await attempt(() =>
    jwtVerify(input.assertion, input.keys, {
      algorithms: [...clientAssertionAlgorithms],
      issuer: input.clientId,
      subject: input.clientId,
      clockTolerance: TOLERANCE_SECONDS,
      requiredClaims: ["aud", "exp", "jti"],
    }),
  );
  return verified.isOk ? ok(verified.value.payload) : err(invalidClientError());
}
