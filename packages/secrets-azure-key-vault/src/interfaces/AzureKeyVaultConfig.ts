import type { AzureCloud } from "./AzureCloud.ts";
import type { AzureKeyVaultAuthConfig } from "./AzureKeyVaultAuthConfig.ts";
import type { AzureVaultConfig } from "./AzureVaultConfig.ts";

/**
 * The Key Vaults the provider reads from and how it logs in, as parsed by
 * `azureKeyVaultConfigSchema`.
 */
export interface AzureKeyVaultConfig {
  /** The Azure cloud. */
  readonly cloud: AzureCloud;
  /** Base URL of Microsoft Entra ID, e.g. `https://login.microsoftonline.com`; set by `cloud` unless given. */
  readonly authorityHost: string;
  /** How to get a token. */
  readonly auth: AzureKeyVaultAuthConfig;
  /** The vaults that may be read, by name in lower case. */
  readonly vaults: Readonly<Record<string, AzureVaultConfig>>;
  /** How long a secret is kept in memory, in milliseconds; 0 turns the cache off. */
  readonly cacheTtl: number;
  /** How long one request to Entra ID or Key Vault may take, in milliseconds. */
  readonly timeout: number;
}
