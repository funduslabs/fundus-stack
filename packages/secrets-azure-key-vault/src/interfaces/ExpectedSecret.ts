import type { AzureKeyVaultSecretReference } from "./AzureKeyVaultSecretReference.ts";

/**
 * What a Key Vault secret read must match, checked by `keyVaultSecretOf`.
 */
export interface ExpectedSecret {
  /** The reference that was read. */
  readonly reference: AzureKeyVaultSecretReference;
  /** What to name in an error: the formatted reference. */
  readonly subject: string;
  /** The host of the vault, `<vault>.<suffix>`. */
  readonly vaultHost: string;
}
