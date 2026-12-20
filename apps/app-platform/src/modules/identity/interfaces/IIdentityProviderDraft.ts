/** What the form of an identity provider holds, as typed. */
export interface IIdentityProviderDraft {
  /** The name shown on the sign-in screen. */
  readonly name: string;
  /** The issuer URL. */
  readonly issuer: string;
  /** The client id at the provider. */
  readonly clientId: string;
  /** A new client secret; empty on an existing provider keeps the current one. */
  readonly clientSecret: string;
  /** The scopes, separated by spaces. */
  readonly scopesText: string;
  /** The email domains, separated by spaces or commas. */
  readonly emailDomainsText: string;
}
