import { FundusError } from "@fundusstack/core";

/** The error for a `200` whose body is not what Vault answers. */
export function unexpectedVaultAnswer(subject: string): FundusError {
  return new FundusError("secret_provider_rejected", `Vault answered "${subject}" unexpectedly.`, {
    status: 502,
    details: { subject },
  });
}
