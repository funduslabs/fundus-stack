import { FundusError } from "@fundusstack/core";
import { formatSecretReference, parseSecretReference, type ISecretProvider } from "@fundusstack/secrets";
import { authorizeSecret } from "./authorizeSecret.ts";
import { createSecretCache } from "./createSecretCache.ts";
import { createTokenSource } from "./createTokenSource.ts";
import type { AzureKeyVaultConfig } from "./interfaces/AzureKeyVaultConfig.ts";
import type { AzureKeyVaultProviderContext } from "./interfaces/AzureKeyVaultProviderContext.ts";
import { loadClientCertificate } from "./loadClientCertificate.ts";
import { readKeyVaultSecret } from "./readKeyVaultSecret.ts";

/**
 * The `SecretProvider` for `azkv://` references against Azure Key Vault,
 * over its REST API with a Microsoft Entra token (workload identity,
 * managed identity or client credentials). The current or a pinned
 * version of a secret is kept in memory for `cacheTtl`, never past the
 * secret's expiry. Vaults, tenants and secret prefixes are checked before
 * Key Vault is called. Errors are `FundusError`s naming the reference,
 * never a value; nothing is logged.
 *
 * ```ts
 * const azureKeyVault = createAzureKeyVaultSecretProvider(config.azureKeyVault);
 * const resolver = createSecretResolver([azureKeyVault]);
 * const { value } = await resolver.resolve("azkv://example-kv/fundus-ten-a--github", { tenantId: "ten_a" });
 * ```
 *
 * @param config - The Entra auth, the configured vaults with their tenants and prefixes, the cache lifetime and the timeout.
 * @returns The provider for the `azkv` scheme.
 */
export function createAzureKeyVaultSecretProvider(config: AzureKeyVaultConfig): ISecretProvider<"azkv"> {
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
      const reference = parseSecretReference(formatSecretReference(input));
      if (reference?.scheme !== "azkv") {
        throw new FundusError("invalid_secret_reference", "The secret reference is malformed.", {
          status: 400,
        });
      }
      const vault = authorizeSecret({
        config,
        tenantId: context.tenantId,
        vault: reference.vault,
        secret: reference.secret,
        subject: formatSecretReference(reference),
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
