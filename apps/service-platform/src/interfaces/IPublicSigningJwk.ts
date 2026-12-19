/**
 * The public part of an RS256 signing key as published in the JWKS.
 */
export interface IPublicSigningJwk {
  /** Key type. */
  readonly kty: "RSA";
  /** Key id. */
  readonly kid: string;
  /** What the key is for: signatures. */
  readonly use: "sig";
  /** Algorithm. */
  readonly alg: "RS256";
  /** Modulus, base64url. */
  readonly n: string;
  /** Exponent, base64url. */
  readonly e: string;
}
