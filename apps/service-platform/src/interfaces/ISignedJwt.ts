/**
 * A JWT the platform signed.
 */
export interface ISignedJwt {
  /** The compact JWT. */
  readonly token: string;
  /** Its `jti`. */
  readonly id: string;
  /** Id of the key that signed it. */
  readonly keyId: string;
}
