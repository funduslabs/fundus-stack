/**
 * What an authorization request needs consent for.
 */
export interface ConsentCoverageInput {
  /** The product of `resource`, or null. */
  readonly product: string | null;
  /** The identity claims; empty without `openid`. */
  readonly claims: readonly string[];
}
