import type { ISecretResolveContext } from "@fundusstack/secrets";
import type { AzureKeyVaultSecretReference } from "./AzureKeyVaultSecretReference.ts";

/**
 * The provider of `azkv://` references, made by
 * `createAzureKeyVaultSecretProvider`.
 */
export interface AzureKeyVaultSecretProvider {
  /** The scheme it resolves. */
  readonly scheme: "azkv";
  /**
   * Reads the current value of a reference, given parsed or as text; a
   * malformed one rejects with `invalid_secret_reference`.
   */
  resolve(
    reference: AzureKeyVaultSecretReference | string,
    context: ISecretResolveContext,
  ): Promise<{
    /** The secret value. Never log it. */
    readonly value: string;
    /** The version of the secret in Key Vault. */
    readonly version: string;
    /** When the secret expires in Key Vault, if it does. */
    readonly expiresAt?: Date;
  }>;
}
