/**
 * Outcome of the transaction of a user deletion; refusals are thrown after it.
 */
export type UserDeletion =
  | { readonly kind: "deleted" }
  | { readonly kind: "not_found" }
  | { readonly kind: "managed_externally" }
  | { readonly kind: "last_owner" };
