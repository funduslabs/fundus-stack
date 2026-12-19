import { FundusError } from "@fundusstack/core";
import { authorizeSecret } from "./authorizeSecret.ts";
import { createSecretCache } from "./createSecretCache.ts";
import { createTokenSource } from "./createTokenSource.ts";
import { formatAzureKeyVaultReference } from "./formatAzureKeyVaultReference.ts";
import type { AzureKeyVaultConfig } from "./interfaces/AzureKeyVaultConfig.ts";
import type { AzureKeyVaultProviderContext } from "./interfaces/AzureKeyVaultProviderContext.ts";
import type { AzureKeyVaultSecretProvider } from "./interfaces/AzureKeyVaultSecretProvider.ts";
import { loadClientCertificate } from "./loadClientCertificate.ts";
import { parseAzureKeyVaultReference } from "./parseAzureKeyVaultReference.ts";
import { readKeyVaultSecret } from "./readKeyVaultSecret.ts";

/**
 * The provider for `azkv://` references against Azure Key Vault,
 * over its REST API with a Microsoft Entra token (workload identity,
 * managed identity or client credentials). The current or a pinned
 * version of a secret is kept in memory for `cacheTtl`, never past the
 * secret's expiry. Vaults, tenants and secret prefixes are checked before
 * Key Vault is called. Errors are `FundusError`s naming the reference,
 * never a value; nothing is logged.
 *
 * ```ts
 * const azureKeyVault = createAzureKeyVaultSecretProvider(config.azureKeyVault);
 * const { value } = await azureKeyVault.resolve("azkv://example-kv/fundus-ten-a--github", { tenantId: "ten_a" });
 * ```
 *
 * @param config - The Entra auth, the configured vaults with their tenants and prefixes, the cache lifetime and the timeout.
 * @returns The provider for the `azkv` scheme.
 */
export function createAzureKeyVaultSecretProvider(config: AzureKeyVaultConfig): AzureKeyVaultSecretProvider {
  const certificate =
    config.auth.method === "clientCertificate" ? loadClientCertificate(config.auth.certificate) : undefined;
  const provider: AzureKeyVaultProviderContext = {
    config,
    tokens: createTokenSource(config, certificate),
    cache: createSecretCache(config.cacheTtl),
  };
  return {
    scheme: "azkv",

    resolve: async (input, context) => {
      context.signal?.throwIfAborted();
      const reference = parseAzureKeyVaultReference(
        typeof input === "string" ? input : formatAzureKeyVaultReference(input),
      );
      if (reference === undefined) {
        throw new FundusError("invalid_secret_reference", "The secret reference is malformed.", {
          status: 400,
        });
      }
      const vault = authorizeSecret({
        config,
        tenantId: context.tenantId,
        vault: reference.vault,
        secret: reference.secret,
        subject: formatAzureKeyVaultReference(reference),
      });
      const secret = await readKeyVaultSecret(provider, { reference, vault, context });
      return {
        value: secret.value,
        version: secret.version,
        ...(secret.expiresAt === undefined ? {} : { expiresAt: new Date(secret.expiresAt) }),
      };
    },
  };
}
