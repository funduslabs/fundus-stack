/**
 * Columns of an identity provider to set; absent ones stay.
 */
export interface IIdentityProviderChanges {
  /** Name shown on the sign-in screen. */
  readonly name?: string;
  /** Issuer URL. */
  readonly issuer?: string;
  /** Client id at the provider. */
  readonly clientId?: string;
  /** The encrypted client secret. */
  readonly clientSecret?: string;
  /** When the client secret was set. */
  readonly clientSecretUpdatedAt?: Date;
  /** Scopes of the sign-in. */
  readonly scopes?: readonly string[];
  /** Domains the provider may vouch for. */
  readonly emailDomains?: readonly string[];
  /** `active` or `disabled`. */
  readonly status?: "active" | "disabled";
}
