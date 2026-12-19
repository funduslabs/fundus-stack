import type { IAzureKeyVaultSecretReference } from "@fundusstack/secrets";

/**
 * What a Key Vault secret read must match, checked by `keyVaultSecretOf`.
 */
export interface ExpectedSecret {
  /** The reference that was read. */
  readonly reference: IAzureKeyVaultSecretReference;
  /** What to name in an error: the formatted reference. */
  readonly subject: string;
  /** The host of the vault, `<vault>.<suffix>`. */
  readonly vaultHost: string;
}
