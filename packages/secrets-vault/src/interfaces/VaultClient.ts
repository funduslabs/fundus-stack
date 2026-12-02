import type { VaultClientResponse } from "./VaultClientResponse.ts";
import type { VaultRequestInput } from "./VaultRequestInput.ts";

/**
 * Sends authenticated requests to one Vault, logging in when needed.
 */
export interface VaultClient {
  /** Sends a request with the current token; when Vault calls the token invalid it logs in again once and retries. */
  request(input: VaultRequestInput): Promise<VaultClientResponse>;
}
