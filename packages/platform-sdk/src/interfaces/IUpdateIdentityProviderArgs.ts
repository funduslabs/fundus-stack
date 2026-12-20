/** Changes of an identity provider; attributes left out stay as they are. */
export interface IUpdateIdentityProviderArgs {
  /** The `etag` of the provider as last read; another change in between is a `412`. */
  readonly etag: string;
  /** The new name shown on the sign-in screen. */
  readonly name?: string;
  /** The new issuer URL. */
  readonly issuer?: string;
  /** The new client id. */
  readonly clientId?: string;
  /** A new client secret; replaces the old one and sets `clientSecretUpdatedAt`. */
  readonly clientSecret?: string;
  /** The new scopes, with `openid`; replaces the old list. */
  readonly scopes?: readonly string[];
  /** The new email domains; replaces the old list. */
  readonly emailDomains?: readonly string[];
  /** `disabled` hides the provider at sign-in; `active` offers it again. */
  readonly status?: "active" | "disabled";
}
