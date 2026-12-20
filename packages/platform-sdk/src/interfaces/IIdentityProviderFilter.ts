/** `filter[…]` of `identityProviders.list`. */
export interface IIdentityProviderFilter {
  /** Providers in any of these states. */
  readonly status?: readonly ("active" | "disabled")[];
}
