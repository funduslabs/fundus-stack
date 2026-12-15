import { FundusError } from "@fundusstack/core";

/**
 * The `FundusError` for a failed Key Vault response. Key Vault's own error
 * text is left out, so nothing it echoes reaches a message or a log; the
 * subject is a reference, never a value. Only the structured inner error
 * code is read, to tell a disabled secret from a refused one.
 */
export function keyVaultErrorOf(status: number, body: unknown, subject: string): FundusError {
  const details = { subject, keyVaultStatus: status };
  if (status === 403 && innerErrorCodeOf(body) === "SecretDisabled") {
    return new FundusError("secret_inactive", `"${subject}" is disabled, expired or not yet valid.`, {
      status: 409,
      details,
    });
  }
  if (status === 404) {
    return new FundusError("secret_not_found", `Key Vault has no secret at "${subject}".`, {
      status: 404,
      details,
    });
  }
  if (status === 403) {
    return new FundusError("secret_forbidden", `Key Vault refused access to "${subject}".`, {
      status: 403,
      details,
    });
  }
  if (status === 401) {
    return new FundusError("secret_provider_auth_failed", `Key Vault refused the token for "${subject}".`, {
      status: 502,
      details,
    });
  }
  if (status === 429 || status >= 500) {
    return new FundusError("secret_provider_unavailable", `Key Vault could not answer for "${subject}".`, {
      status: 503,
      details,
    });
  }
  return new FundusError("secret_provider_rejected", `Key Vault rejected the request for "${subject}".`, {
    status: 502,
    details,
  });
}

/** `error.innererror.code` of a Key Vault error body, if any. */
function innerErrorCodeOf(body: unknown): unknown {
  if (typeof body !== "object" || body === null) return undefined;
  const { error } = body as { error?: unknown };
  if (typeof error !== "object" || error === null) return undefined;
  const { innererror } = error as { innererror?: unknown };
  if (typeof innererror !== "object" || innererror === null) return undefined;
  return (innererror as { code?: unknown }).code;
}
