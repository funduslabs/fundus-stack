import type { TokenSource } from "./interfaces/TokenSource.ts";
import type { VaultConfig } from "./interfaces/VaultConfig.ts";
import type { VaultToken } from "./interfaces/VaultToken.ts";
import { logInToVault } from "./logInToVault.ts";

/**
 * Keeps the Vault token of a provider. It logs in on first use and again
 * once 80 % of the token's lifetime has passed; concurrent callers share
 * one login.
 *
 * @param config - The Vault configuration whose auth method is used to log in.
 * @returns A source that hands out the current token and drops one Vault refused.
 */
export function createTokenSource(config: VaultConfig): TokenSource {
  let current: VaultToken | undefined;
  let pending: Promise<VaultToken> | undefined;
  return {
    canLogIn: config.auth.method !== "token",
    token: async () => {
      if (current !== undefined && (current.renewAt === undefined || Date.now() < current.renewAt)) {
        return current;
      }
      pending ??= logInToVault(config).finally(() => {
        pending = undefined;
      });
      current = await pending;
      return current;
    },
    discard: (token) => {
      if (current?.token === token) current = undefined;
    },
  };
}
