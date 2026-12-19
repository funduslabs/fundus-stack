import type { IConsent } from "../interfaces/IConsent.ts";
import type { IConsentsCoverArgs } from "../interfaces/IConsentsCoverArgs.ts";

/**
 * Whether a user's remembered consents to an application cover a request:
 * the product of `resource`, and sign-in with every requested claim.
 *
 * @param consents - The consents the user gave the application before.
 * @param input - The requested product (`null` for none) and claims.
 * @returns `true` when no new consent is needed.
 */
export function consentsCover(consents: readonly IConsent[], input: IConsentsCoverArgs): boolean {
  const isProductCovered =
    input.product === null || consents.some((consent) => consent.product === input.product);
  const signIn = consents.find((consent) => consent.product === null);
  const hasEveryClaimCovered =
    input.claims.length === 0 ||
    (signIn !== undefined && input.claims.every((claim) => signIn.claims.includes(claim)));
  return isProductCovered && hasEveryClaimCovered;
}
