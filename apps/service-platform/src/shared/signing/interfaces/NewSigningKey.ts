import type { PublicSigningJwk } from "./PublicSigningJwk.ts";

/**
 * A signing key to store.
 */
export interface NewSigningKey {
  /** Key id (`key_…`). */
  readonly id: string;
  /** The public JWK. */
  readonly publicJwk: PublicSigningJwk;
  /** The private JWK, encrypted. */
  readonly privateJwk: string;
  /** When it was created. */
  readonly createdAt: Date;
}
