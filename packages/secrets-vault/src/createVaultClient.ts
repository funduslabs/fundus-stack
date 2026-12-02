import { createTokenSource } from "./createTokenSource.ts";
import type { VaultClient } from "./interfaces/VaultClient.ts";
import type { VaultConfig } from "./interfaces/VaultConfig.ts";
import { sendVaultRequest } from "./sendVaultRequest.ts";

/**
 * A client for one Vault. A `403` with a token from a login may mean the
 * token was revoked or expired early, so the client logs in again once and
 * retries; with `token` auth the `403` is returned as it is.
 */
export function createVaultClient(config: VaultConfig): VaultClient {
  const tokens = createTokenSource(config);
  return {
    request: async (input) => {
      const token = await tokens.token();
      const response = await sendVaultRequest({ ...input, config, token });
      if (response.status !== 403 || !tokens.canLogIn) return response;
      tokens.discard(token);
      return sendVaultRequest({ ...input, config, token: await tokens.token() });
    },
  };
}
