import type { VaultRequestInput } from "./VaultRequestInput.ts";
import type { VaultResponse } from "./VaultResponse.ts";

/**
 * Sends authenticated requests to one Vault, logging in when needed.
 */
export interface VaultClient {
  /** Sends a request with the current token; after a `403` it logs in again once and retries. */
  request(input: VaultRequestInput): Promise<VaultResponse>;
}
