import type { AzureKeyVaultConfig } from "./AzureKeyVaultConfig.ts";

/**
 * A secret a tenant wants to read, checked by `authorizeSecret`.
 */
export interface AuthorizeSecretInput {
  /** The provider's configuration. */
  readonly config: AzureKeyVaultConfig;
  /** The tenant. */
  readonly tenantId: string;
  /** The vault name. */
  readonly vault: string;
  /** The secret name. */
  readonly secret: string;
  /** What to name in an error: the reference. */
  readonly subject: string;
}
