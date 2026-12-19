import { FundusError } from "@fundusstack/core";

/**
 * The `FundusError` for a failed Vault response. Vault's own error text is
 * left out, so nothing Vault echoes reaches a message or a log; the
 * subject is a reference or a lease id, never a value.
 *
 * @param status - The HTTP status Vault answered with.
 * @param subject - The reference or lease id named in the error.
 * @returns `secret_not_found` for 404, `secret_forbidden` for 403, `secret_provider_rejected` for 400, else `secret_provider_unavailable`.
 */
export function vaultErrorOf(status: number, subject: string): FundusError {
  const details = { subject, vaultStatus: status };
  if (status === 404) {
    return new FundusError("secret_not_found", `Vault has no secret at "${subject}".`, {
      status: 404,
      details,
    });
  }
  if (status === 403) {
    return new FundusError("secret_forbidden", `Vault refused access to "${subject}".`, {
      status: 403,
      details,
    });
  }
  if (status === 400) {
    return new FundusError("secret_provider_rejected", `Vault rejected the request for "${subject}".`, {
      status: 502,
      details,
    });
  }
  return new FundusError("secret_provider_unavailable", `Vault could not answer for "${subject}".`, {
    status: 503,
    details,
  });
}
