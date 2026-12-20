import { createHmac } from "node:crypto";
import type { ISsoProofs } from "../interfaces/ISsoProofs.ts";
import type { ISsoProofsOfArgs } from "../interfaces/ISsoProofsOfArgs.ts";

/**
 * The `nonce` and the PKCE verifier of a single sign-on, derived instead of
 * stored: HMAC-SHA256 with the interaction secret as key over a label of
 * its own and the id of the sign-in, base64url. Only the browser that
 * started the sign-in holds the secret, of which the database keeps only
 * the hash, so the same values come back at the callback from its cookie
 * and from nowhere else. The verifier has 43 characters, as RFC 7636 § 4.1
 * asks.
 *
 * @param input - The interaction secret and the sign-in.
 * @returns The `nonce` and the PKCE verifier.
 */
export function ssoProofsOf(input: ISsoProofsOfArgs): ISsoProofs {
  return {
    nonce: derive(input, "nonce"),
    codeVerifier: derive(input, "pkce-verifier"),
  };
}

/** HMAC-SHA256 of `<label>:<sign-in id>` with the interaction secret, base64url. */
function derive(input: ISsoProofsOfArgs, label: string): string {
  return createHmac("sha256", input.interactionSecret)
    .update(`${label}:${input.signInId}`, "utf8")
    .digest("base64url");
}
