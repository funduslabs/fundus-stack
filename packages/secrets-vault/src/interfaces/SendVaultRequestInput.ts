import type { VaultConfig } from "./VaultConfig.ts";
import type { VaultRequestInput } from "./VaultRequestInput.ts";

/**
 * One request to Vault with the token to send, if any.
 */
export interface SendVaultRequestInput extends VaultRequestInput {
  /** The provider's configuration (address, namespace, timeout). */
  readonly config: VaultConfig;
  /** The Vault token; absent for logins. */
  readonly token?: string;
}
