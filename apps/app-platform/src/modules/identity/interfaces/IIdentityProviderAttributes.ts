/** The attributes of an identity provider that the form sends. */
export interface IIdentityProviderAttributes {
  /** The name shown on the sign-in screen. */
  readonly name: string;
  /** The issuer URL. */
  readonly issuer: string;
  /** The client id at the provider. */
  readonly clientId: string;
  /** A new client secret, only when one was typed. */
  readonly clientSecret?: string;
  /** The scopes, with `openid`. */
  readonly scopes: readonly string[];
  /** The lower-case email domains. */
  readonly emailDomains: readonly string[];
}
