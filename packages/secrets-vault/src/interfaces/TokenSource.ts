import type { VaultToken } from "./VaultToken.ts";

/**
 * Hands out the current Vault token and logs in again when it expires.
 */
export interface TokenSource {
  /** Whether a new token can be obtained by logging in again (not for `token` auth). */
  readonly canLogIn: boolean;
  /** The current token; logs in first when there is none or it is about to expire. */
  token(): Promise<VaultToken>;
  /** Forgets a token Vault called invalid, so the next `token()` logs in again. */
  discard(token: string): void;
}
