/**
 * Why an invitation was not created or changed, as its transaction found
 * it; the service throws the error after the transaction.
 */
export type InvitationRefusal =
  | { readonly kind: "not_found" }
  | { readonly kind: "not_pending"; readonly status: string }
  | { readonly kind: "already_member" }
  | { readonly kind: "already_invited" }
  | { readonly kind: "unknown_team"; readonly index: number };
