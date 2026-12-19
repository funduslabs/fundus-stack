import type { AzureKeyVaultConfig } from "./interfaces/AzureKeyVaultConfig.ts";
import type { ClientCertificate } from "./interfaces/ClientCertificate.ts";
import type { EntraToken } from "./interfaces/EntraToken.ts";
import type { TokenSource } from "./interfaces/TokenSource.ts";
import { requestEntraToken } from "./requestEntraToken.ts";

/**
 * Keeps the Key Vault token of a provider. It logs in on first use and
 * again once 80 % of the token's lifetime has passed; concurrent callers
 * share one login.
 *
 * @param config - The Entra tenant, authority and auth method used to log in.
 * @param certificate - The loaded client certificate for `clientCertificate` auth; absent for other methods.
 * @returns A source that hands out the current token and drops one Key Vault refused.
 */
export function createTokenSource(
  config: AzureKeyVaultConfig,
  certificate: ClientCertificate | undefined,
): TokenSource {
  let current: EntraToken | undefined;
  let pending: Promise<EntraToken> | undefined;
  return {
    token: async () => {
      if (current !== undefined && Date.now() < current.renewAt) return current;
      pending ??= requestEntraToken(config, certificate).finally(() => {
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
