/**
 * Why a credential was not created: its name is taken among the account's
 * credentials that are not revoked, or two are open already.
 */
export type CredentialRefusal = { readonly kind: "name_taken" } | { readonly kind: "limit_reached" };
