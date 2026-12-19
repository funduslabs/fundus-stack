/** What an accepted authorization request is for. */
export interface IAuthorizeTarget {
  /** The product of `resource`; `null` for sign-in only. */
  readonly product: string | null;
  /** The identity claims of the scope; empty without `openid`. */
  readonly claims: readonly string[];
}
