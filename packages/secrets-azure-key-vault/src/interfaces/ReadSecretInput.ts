import type { ISecretResolveContext } from "@fundusstack/secrets";
import type { AzureKeyVaultSecretReference } from "./AzureKeyVaultSecretReference.ts";
import type { AzureVaultConfig } from "./AzureVaultConfig.ts";

/**
 * A secret to read, already checked by `authorizeSecret`.
 */
export interface ReadSecretInput {
  /** The reference. */
  readonly reference: AzureKeyVaultSecretReference;
  /** The configured vault the reference points to. */
  readonly vault: AzureVaultConfig;
  /** The caller's tenant and abort signal. */
  readonly context: ISecretResolveContext;
}
