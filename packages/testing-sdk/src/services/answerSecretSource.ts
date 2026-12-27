import { attemptSync } from "@fundusstack/platform-sdk/core";
import { decodeJwt, type JWTPayload } from "jose";
import type { IAnswerSecretSourceArgs } from "../interfaces/IAnswerSecretSourceArgs.ts";
import type { ISecretSourceAnswer } from "../interfaces/ISecretSourceAnswer.ts";
import { answerSecretEntries } from "./answerSecretEntries.ts";
import { answerSecretResolutions } from "./answerSecretResolutions.ts";
import { sourceErrorOf } from "./sourceErrorOf.ts";

/** The longest a token of the platform may be valid, in seconds. */
const MAX_TOKEN_SECONDS = 60;
/** The version of the contract the fake implements. */
const CONTRACT_VERSION = "1.0.0";

/**
 * The answer of the fake secret source to one request, as the contract of
 * secret sources (`secretSource.v1.json` of `@fundusstack/server-sdk/secrets`)
 * describes it. The bearer token must be a JWT with `aud` the URL of the
 * source, a `tenantId`, and an `exp` in the future at most 60 seconds after
 * `iat`; the signature is not verified, which a real source must do with the
 * keys of `iss`.
 *
 * @param input - The request, the URL of the source, whether it can serve, its secrets, and the callback that records every resolved entry.
 * @returns The status, headers and body.
 */
export function answerSecretSource(input: IAnswerSecretSourceArgs): ISecretSourceAnswer {
  const tenantId = tenantOf(input.authorization, input.audience);
  if (tenantId === undefined) {
    return sourceErrorOf({
      status: 401,
      code: "unauthenticated",
      detail: "No valid token of the platform for this source.",
    });
  }
  if (!input.isAvailable) {
    return sourceErrorOf({
      status: 503,
      code: "secret_source_unavailable",
      detail: "The source cannot be read.",
    });
  }
  const url = new URL(input.target, input.audience);
  const secrets = input.secrets.get(tenantId) ?? new Map();
  const route = `${input.method} ${url.pathname}`;
  if (route === "GET /status") {
    return { status: 200, body: { meta: { status: "ok", contractVersion: CONTRACT_VERSION } } };
  }
  if (route === "GET /secret-entries") return answerSecretEntries(url.searchParams, secrets);
  if (route === "POST /secret-resolutions") {
    return answerSecretResolutions({
      text: input.text,
      tenantId,
      secrets,
      recordResolution: input.recordResolution,
    });
  }
  return sourceErrorOf({ status: 404, code: "not_found", detail: "The contract has no such operation." });
}

/** The tenant of a bearer JWT of the platform for this source; `undefined` for any other token. */
function tenantOf(authorization: string | undefined, audience: string): string | undefined {
  if (authorization?.startsWith("Bearer ") !== true) return undefined;
  const claims = attemptSync(() => decodeJwt(authorization.slice("Bearer ".length)));
  if (!claims.isOk || !isFreshFor(claims.value, audience)) return undefined;
  const { tenantId } = claims.value;
  return typeof tenantId === "string" && tenantId !== "" ? tenantId : undefined;
}

/** Whether claims name the source as `aud` and expire in the future, at most 60 seconds after they were issued. */
function isFreshFor(claims: JWTPayload, audience: string): boolean {
  const { aud, exp, iat } = claims;
  const now = Date.now() / 1000;
  const isForSource = aud === audience || (Array.isArray(aud) && aud.includes(audience));
  return isForSource && exp !== undefined && exp > now && exp - (iat ?? now) <= MAX_TOKEN_SECONDS;
}
