import type { EntraToken } from "./EntraToken.ts";

/**
 * Hands out the current Key Vault token and gets a new one when it is
 * about to expire.
 */
export interface TokenSource {
  /** The current token; logs in first when there is none or it is about to expire. */
  token(): Promise<EntraToken>;
  /** Forgets a token Key Vault refused, so the next `token()` logs in again. */
  discard(token: string): void;
}
