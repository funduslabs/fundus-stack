import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type JWTPayload, jwtVerify } from "jose";
import { ID_TOKEN_ALGORITHMS } from "../constants/ID_TOKEN_ALGORITHMS.ts";
import type { IProviderIdentity } from "../interfaces/IProviderIdentity.ts";
import type { IVerifyProviderIdTokenArgs } from "../interfaces/IVerifyProviderIdTokenArgs.ts";
import { atHashOf } from "./atHashOf.ts";
import { providerAmrOf } from "./providerAmrOf.ts";
import { secretMatches } from "./secretMatches.ts";

/** Seconds the clocks of the platform and the provider may differ. */
const CLOCK_TOLERANCE_SECONDS = 5;

/** Longest `sub` accepted (OpenID Connect Core 1.0 § 2). */
const MAX_SUBJECT_LENGTH = 255;

/**
 * Verifies an ID token of an identity provider (OpenID Connect Core 1.0
 * § 3.1.3.7): signed with an asymmetric algorithm that the discovery
 * document lists, by a key of the provider; `iss` equal to the issuer;
 * `aud` containing the client id and, with several audiences or an `azp`,
 * `azp` equal to it; `exp` and `iat` within 5 seconds; `nonce` equal to the
 * sign-in's; `at_hash`, when present, matching the access token; a `sub`.
 *
 * @param input - The token, the keys and what it must state.
 * @returns Who the provider vouched for, or why the token is refused.
 */
export async function verifyProviderIdToken(
  input: IVerifyProviderIdTokenArgs,
): Promise<IResult<IProviderIdentity, string>> {
  const supported = input.supportedAlgorithms;
  const algorithms = ID_TOKEN_ALGORITHMS.filter((alg) => supported === undefined || supported.includes(alg));
  const verified = await attempt(() =>
    jwtVerify(input.idToken, input.keys, {
      issuer: input.issuer,
      audience: input.clientId,
      algorithms: [...algorithms],
      clockTolerance: CLOCK_TOLERANCE_SECONDS,
      requiredClaims: ["iss", "sub", "aud", "exp", "iat"],
    }),
  );
  if (!verified.isOk) return err(`id_token_rejected ${reasonOf(verified.error)}`);
  const { payload, protectedHeader } = verified.value;
  const problem = claimProblemOf(payload, input) ?? accessTokenProblemOf(payload, input, protectedHeader.alg);
  if (problem !== undefined) return err(problem);
  return ok(identityOf(payload));
}

/** jose's message, which names the failed check and never the token. */
function reasonOf(error: unknown): string {
  return error instanceof Error ? error.message : "unknown";
}

/** What is wrong with `azp`, `iat`, `nonce` or `sub`, if anything. */
function claimProblemOf(payload: JWTPayload, input: IVerifyProviderIdTokenArgs): string | undefined {
  if (!isAuthorizedParty(payload, input.clientId)) return "azp_mismatch";
  if ((payload.iat ?? 0) > Date.now() / 1000 + CLOCK_TOLERANCE_SECONDS) return "iat_in_future";
  const nonce = payload["nonce"];
  if (typeof nonce !== "string" || !secretMatches({ presented: nonce, expected: input.nonce }))
    return "nonce_mismatch";
  const subject = payload.sub ?? "";
  return subject === "" || subject.length > MAX_SUBJECT_LENGTH ? "sub_invalid" : undefined;
}

/** Whether `azp` names the client, where there are several audiences or an `azp` at all. */
function isAuthorizedParty(payload: JWTPayload, clientId: string): boolean {
  const azp = payload["azp"];
  const hasSeveralAudiences = Array.isArray(payload.aud) && payload.aud.length > 1;
  return (!hasSeveralAudiences && azp === undefined) || azp === clientId;
}

/** What is wrong with `at_hash`, if it is present. */
function accessTokenProblemOf(
  payload: JWTPayload,
  input: IVerifyProviderIdTokenArgs,
  algorithm: string,
): string | undefined {
  const atHash = payload["at_hash"];
  if (atHash === undefined) return undefined;
  if (input.accessToken === undefined || atHash !== atHashOf(input.accessToken, algorithm))
    return "at_hash_mismatch";
  return undefined;
}

/** The subject, address, name and authentication methods the token vouches for. */
function identityOf(payload: JWTPayload): IProviderIdentity {
  const { email, name } = payload;
  return {
    subject: payload.sub ?? "",
    ...(typeof email === "string" ? { email: email.toLowerCase() } : {}),
    isEmailVerified: payload["email_verified"] === true,
    ...(typeof name === "string" ? { name } : {}),
    amr: providerAmrOf(payload["amr"]),
  };
}
