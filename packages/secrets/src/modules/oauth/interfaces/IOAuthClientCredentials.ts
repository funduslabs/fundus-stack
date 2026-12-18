import type { IOAuthClientAuthMethod } from "./IOAuthClientAuthMethod.ts";

/**
 * The OAuth client the product uses at one target: pre-registered (the
 * secret as a secret reference, or encrypted by `encryptClientSecret`) or
 * from `registerClient` (the secret encrypted with the key ring). Plain
 * data the product stores.
 */
export interface IOAuthClientCredentials {
  /** Issuer the client is registered at; it is used with no other, so its secret never reaches another server. */
  readonly issuer: string;
  /** The client id at the authorization server. */
  readonly clientId: string;
  /** How the client authenticates; anything but `none` needs `clientSecret`. */
  readonly tokenEndpointAuthMethod: IOAuthClientAuthMethod;
  /**
   * The client secret: a reference such as `vault://secret/oauth/jira#client_secret`
   * resolved for the tenant, or the ciphertext `registerClient` or
   * `encryptClientSecret` returned.
   */
  readonly clientSecret?: { readonly reference: string } | { readonly ciphertext: string };
  /** When a registered client's secret expires; register again before. Absent: never. */
  readonly clientSecretExpiresAt?: Date;
}
