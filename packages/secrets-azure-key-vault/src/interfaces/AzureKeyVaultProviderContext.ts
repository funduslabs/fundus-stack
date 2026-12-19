import type { AzureKeyVaultConfig } from "./AzureKeyVaultConfig.ts";
import type { SecretCache } from "./SecretCache.ts";
import type { TokenSource } from "./TokenSource.ts";

/**
 * What the parts of one Azure Key Vault provider share.
 */
export interface AzureKeyVaultProviderContext {
  /** The provider's configuration. */
  readonly config: AzureKeyVaultConfig;
  /** The provider's Key Vault token. */
  readonly tokens: TokenSource;
  /** The provider's secret cache. */
  readonly cache: SecretCache;
}
