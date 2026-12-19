import { formatAzureKeyVaultReference } from "./formatAzureKeyVaultReference.ts";
import { azureClouds } from "./azureClouds.ts";
import { getFromKeyVault } from "./getFromKeyVault.ts";
import type { AzureKeyVaultProviderContext } from "./interfaces/AzureKeyVaultProviderContext.ts";
import type { KeyVaultSecret } from "./interfaces/KeyVaultSecret.ts";
import type { ReadSecretInput } from "./interfaces/ReadSecretInput.ts";
import { keyVaultErrorOf } from "./keyVaultErrorOf.ts";
import { keyVaultSecretOf } from "./keyVaultSecretOf.ts";

/** The Key Vault REST API version the provider speaks. */
const API_VERSION = "7.5";

/**
 * Reads a secret, from the cache when it is fresh.
 *
 * @param provider - The configuration, token source, cache and vault settings of the provider.
 * @param input - The `azkv://` reference, the configuration of its vault and the resolve context with tenant and abort signal.
 * @returns The secret's value, version and expiry; the error of the Key Vault answer when it cannot be read.
 */
export async function readKeyVaultSecret(
  provider: AzureKeyVaultProviderContext,
  { reference, vault, context }: ReadSecretInput,
): Promise<KeyVaultSecret> {
  const subject = formatAzureKeyVaultReference(reference);
  const key = `${context.tenantId}\u0000${reference.vault.toLowerCase()}\u0000${reference.secret.toLowerCase()}\u0000${reference.version ?? ""}`;
  const cached = provider.cache.get(key);
  if (cached !== undefined) return cached;
  const response = await getFromKeyVault(
    provider,
    `${vault.url}/secrets/${reference.secret}/${reference.version ?? ""}?api-version=${API_VERSION}`,
    context.signal,
  );
  if (response.status !== 200) throw keyVaultErrorOf(response.status, response.body, subject);
  const secret = keyVaultSecretOf(response.body, {
    reference,
    subject,
    vaultHost: `${reference.vault}.${azureClouds[provider.config.cloud].vaultSuffix}`,
  });
  provider.cache.set(key, secret);
  return secret;
}
