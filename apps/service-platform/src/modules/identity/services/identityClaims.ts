/**
 * The identity scopes that select claims of the ID token and UserInfo, in
 * the order they are shown. `offline_access` is accepted and ignored.
 */
export const identityClaims: readonly string[] = ["openid", "profile", "email"] as const;
