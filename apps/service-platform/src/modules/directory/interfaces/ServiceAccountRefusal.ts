/**
 * Why a service account was not created or changed: it is missing or
 * denied, its name is taken, its owner is no active user, or its expiry
 * has passed.
 */
export type ServiceAccountRefusal =
  | { readonly kind: "not_found" }
  | { readonly kind: "name_taken" }
  | { readonly kind: "invalid_owner" }
  | { readonly kind: "expiry_passed" };
