import type { IAzureKeyVaultSecretReference } from "./IAzureKeyVaultSecretReference.ts";
import type { IVaultSecretReference } from "./IVaultSecretReference.ts";

/**
 * A reference to a secret held in an external store. Configuration and
 * records keep the reference, never the value; a `SecretProvider`
 * resolves it at runtime.
 */
export type ISecretReference = IVaultSecretReference | IAzureKeyVaultSecretReference;
