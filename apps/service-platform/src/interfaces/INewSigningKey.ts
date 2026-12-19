import type { IPublicSigningJwk } from "./IPublicSigningJwk.ts";

/**
 * A signing key to store.
 */
export interface INewSigningKey {
  /** Key id. */
  readonly id: string;
  /** The public JWK. */
  readonly publicJwk: IPublicSigningJwk;
  /** The private JWK, encrypted. */
  readonly privateJwk: string;
  /** When it was created. */
  readonly createdAt: Date;
}
