import type { Consent } from "../interfaces/Consent.ts";
import type { ConsentCoverageInput } from "../interfaces/ConsentCoverageInput.ts";

/**
 * Whether a user's remembered consents to an application cover a request:
 * the product of `resource`, and sign-in with every requested claim.
 */
export function consentsCover(consents: readonly Consent[], input: ConsentCoverageInput): boolean {
  const productCovered =
    input.product === null || consents.some((consent) => consent.product === input.product);
  const signIn = consents.find((consent) => consent.product === null);
  const claimsCovered =
    input.claims.length === 0 ||
    (signIn !== undefined && input.claims.every((claim) => signIn.claims.includes(claim)));
  return productCovered && claimsCovered;
}
