/**
 * An identity provider to create.
 */
export interface INewIdentityProvider {
  /** Id. */
  readonly id: string;
  /** Name shown on the sign-in screen. */
  readonly name: string;
  /** Issuer URL. */
  readonly issuer: string;
  /** Client id at the provider. */
  readonly clientId: string;
  /** The encrypted client secret. */
  readonly clientSecret: string;
  /** Scopes of the sign-in. */
  readonly scopes: readonly string[];
  /** Domains the provider may vouch for. */
  readonly emailDomains: readonly string[];
  /** `active` or `disabled`. */
  readonly status: "active" | "disabled";
}
