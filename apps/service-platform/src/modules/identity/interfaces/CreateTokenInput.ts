import type { TokenHolder } from "./TokenHolder.ts";

/**
 * A token to create for a user or service account, from the request document.
 */
export interface CreateTokenInput {
  /** The user or service account of the path. */
  readonly holder: TokenHolder;
  /** `name` of the document. */
  readonly name: string;
  /** `expiresAt` of the document: a time, `null` or absent for no expiry. */
  readonly expiresAt: string | null | undefined;
}
