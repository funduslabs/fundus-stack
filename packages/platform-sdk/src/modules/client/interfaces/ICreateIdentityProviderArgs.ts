/** A new OIDC identity provider. */
export interface ICreateIdentityProviderArgs {
  /** The name shown on the sign-in screen. */
  readonly name: string;
  /** The issuer URL of the provider, found by OpenID Connect Discovery. */
  readonly issuer: string;
  /** The client id the organisation registered at the provider. */
  readonly clientId: string;
  /** The client secret at the provider; stored encrypted and never returned. */
  readonly clientSecret: string;
  /** The scopes the sign-in asks for, with `openid`; `openid email profile` by default. */
  readonly scopes?: readonly string[];
  /** Lower-case domains whose verified addresses the provider may vouch for; none by default. */
  readonly emailDomains?: readonly string[];
  /** `active` by default. */
  readonly status?: "active" | "disabled";
}
