import { createTokenSource } from "./createTokenSource.ts";
import type { VaultClient } from "./interfaces/VaultClient.ts";
import type { VaultConfig } from "./interfaces/VaultConfig.ts";
import type { VaultResponse } from "./interfaces/VaultResponse.ts";
import { sendVaultRequest } from "./sendVaultRequest.ts";

/**
 * A client for one Vault. When Vault answers `403` with `invalid token`,
 * a token from a login was revoked or expired early, so the client logs
 * in again once and retries. A plain policy denial is returned as it is,
 * so it does not use up a limited AppRole secret id.
 *
 * @param config - The Vault address, namespace, timeout and auth of this Vault.
 * @returns A client whose requests carry the current token and report when it expires.
 */
export function createVaultClient(config: VaultConfig): VaultClient {
  const tokens = createTokenSource(config);
  return {
    request: async (input) => {
      const first = await tokens.token();
      const response = await sendVaultRequest({ ...input, config, token: first.token });
      if (!tokens.canLogIn || !isInvalidToken(response))
        return { ...response, tokenExpiresAt: first.expiresAt };
      tokens.discard(first.token);
      const second = await tokens.token();
      const retried = await sendVaultRequest({ ...input, config, token: second.token });
      return { ...retried, tokenExpiresAt: second.expiresAt };
    },
  };
}

/** Whether Vault refused the request because of the token itself. */
function isInvalidToken(response: VaultResponse): boolean {
  if (response.status !== 403 || typeof response.body !== "object" || response.body === null) return false;
  const errors: unknown = Reflect.get(response.body, "errors");
  return (
    Array.isArray(errors) &&
    errors.some((error) => typeof error === "string" && error.includes("invalid token"))
  );
}
