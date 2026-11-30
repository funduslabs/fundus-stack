/**
 * Why a token was not created: its name is taken among the holder's tokens
 * that are not revoked, or its expiry has passed or is beyond
 * `tokens.maxLifetime`.
 */
export type TokenRefusal =
  | { readonly kind: "name_taken" }
  | { readonly kind: "expiry_passed" }
  | { readonly kind: "expiry_too_late" };
