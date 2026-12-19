import { FundusError } from "@fundusstack/core";

/**
 * The error for a `200` whose body is not what Vault answers.
 *
 * @param subject - The reference or lease id named in the error.
 * @returns `secret_provider_rejected`, with HTTP status 502.
 */
export function unexpectedVaultAnswer(subject: string): FundusError {
  return new FundusError("secret_provider_rejected", `Vault answered "${subject}" unexpectedly.`, {
    status: 502,
    details: { subject },
  });
}
