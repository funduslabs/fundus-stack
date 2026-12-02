import type { VaultResponse } from "./VaultResponse.ts";

/**
 * A response to an authenticated request, with the lifetime of the token
 * that made it.
 */
export interface VaultClientResponse extends VaultResponse {
  /** When the token that made the request expires (epoch milliseconds); leases it issued end then at the latest. */
  readonly tokenExpiresAt?: number | undefined;
}
