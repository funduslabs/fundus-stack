/**
 * The asymmetric algorithms an identity provider may sign its ID tokens
 * with; `none` and the HMAC algorithms never.
 */
export const ID_TOKEN_ALGORITHMS = [
  "RS256",
  "RS384",
  "RS512",
  "PS256",
  "PS384",
  "PS512",
  "ES256",
  "ES384",
  "ES512",
  "EdDSA",
  "Ed25519",
] as const;
