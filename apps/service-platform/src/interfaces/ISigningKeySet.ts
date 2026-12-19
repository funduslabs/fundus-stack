import type { ISigningKeyRow } from "./ISigningKeyRow.ts";

/**
 * Which keys do what at one moment.
 */
export interface ISigningKeySet {
  /** The key that signs now. */
  readonly signing: ISigningKeyRow;
  /** The keys the JWKS lists: the next one before it signs, the signing one, and recent ones after they stopped. */
  readonly published: readonly ISigningKeyRow[];
  /** Whether the next key must be created now, so it is published long enough before it signs. */
  readonly isRotationDue: boolean;
  /** Keys no longer published, to delete. */
  readonly retired: readonly ISigningKeyRow[];
}
