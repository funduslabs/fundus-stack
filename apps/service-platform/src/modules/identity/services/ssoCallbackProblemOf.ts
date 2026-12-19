import { hashToken } from "../../../services/hashToken.ts";
import type { ISsoCallbackProblemOfArgs } from "../interfaces/ISsoCallbackProblemOfArgs.ts";
import { effectiveStatusOf } from "./effectiveStatusOf.ts";
import { secretMatches } from "./secretMatches.ts";

/** Longest authorization code accepted. */
const MAX_CODE_LENGTH = 2048;

/**
 * What is wrong with a callback whose `state` found its sign-in: it must
 * come from the browser that started the sign-in (its interaction cookie,
 * compared in constant time), before the sign-in expired, and carry a code
 * instead of an `error` of the provider.
 *
 * @param input - The sign-in, the query and the cookie's secret.
 * @returns The reason for the log, or `undefined` when the code may be redeemed.
 */
export function ssoCallbackProblemOf(input: ISsoCallbackProblemOfArgs): string | undefined {
  const { signIn, query, interactionSecret } = input;
  if (interactionSecret === undefined) return "interaction_cookie_missing";
  if (!secretMatches({ presented: hashToken(interactionSecret), expected: signIn.interactionHash }))
    return "interaction_cookie_mismatch";
  if (effectiveStatusOf(signIn, new Date()) === "expired") return "expired";
  if (query.error !== undefined) return `provider_error ${query.error.replace(/[^a-z_]/gu, "").slice(0, 64)}`;
  if (query.code === undefined || query.code === "" || query.code.length > MAX_CODE_LENGTH)
    return "code_missing";
  return undefined;
}
