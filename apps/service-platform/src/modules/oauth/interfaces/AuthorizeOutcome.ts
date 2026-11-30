/**
 * What the transaction of an authorization request came to.
 */
export type AuthorizeOutcome =
  | { readonly kind: "code"; readonly code: string }
  | { readonly kind: "consent"; readonly authorizationId: string }
  | { readonly kind: "consent_required" };
