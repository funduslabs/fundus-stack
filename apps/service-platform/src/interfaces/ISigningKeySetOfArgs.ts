import type { ISigningKeyRow } from "./ISigningKeyRow.ts";

/**
 * What `signingKeySetOf` decides on.
 */
export interface ISigningKeySetOfArgs {
  /** Every stored key, oldest first; at least one. */
  readonly rows: readonly ISigningKeyRow[];
  /** The moment, in milliseconds since the epoch. */
  readonly now: number;
  /** How long a key signs (`durations.signingKeyRotation`). */
  readonly rotationMs: number;
  /** `max-age` of the JWKS (`durations.jwksMaxAge`). */
  readonly jwksMaxAgeMs: number;
}
