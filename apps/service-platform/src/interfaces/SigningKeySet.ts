import type { SigningKeyRow } from "./SigningKeyRow.ts";

/**
 * Which keys do what at one moment.
 */
export interface SigningKeySet {
  /** The key that signs now. */
  readonly signing: SigningKeyRow;
  /** The keys the JWKS lists: the next one before it signs, the signing one, and recent ones after they stopped. */
  readonly published: readonly SigningKeyRow[];
  /** Whether the next key must be created now, so it is published long enough before it signs. */
  readonly rotationDue: boolean;
  /** Keys no longer published, to delete. */
  readonly retired: readonly SigningKeyRow[];
}
