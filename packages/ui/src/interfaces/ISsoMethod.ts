/** Single sign-on with an OIDC identity provider that the tenant configured. */
export interface ISsoMethod {
  /** Discriminates the sign-in method. */
  readonly type: "oidc";
  /** Id of the identity provider, passed back when the user chooses it. */
  readonly id: string;
  /** Name on the button, e.g. "Microsoft Entra ID". */
  readonly label: string;
  /** Issuer URL of the identity provider. */
  readonly issuer?: string;
}
