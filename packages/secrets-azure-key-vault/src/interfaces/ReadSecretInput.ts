import type { IAzureKeyVaultSecretReference, ISecretResolveContext } from "@fundusstack/secrets";
import type { AzureVaultConfig } from "./AzureVaultConfig.ts";

/**
 * A secret to read, already checked by `authorizeSecret`.
 */
export interface ReadSecretInput {
  /** The reference. */
  readonly reference: IAzureKeyVaultSecretReference;
  /** The configured vault the reference points to. */
  readonly vault: AzureVaultConfig;
  /** The caller's tenant and abort signal. */
  readonly context: ISecretResolveContext;
}
