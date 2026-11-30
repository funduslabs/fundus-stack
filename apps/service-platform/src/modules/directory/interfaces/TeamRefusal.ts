/**
 * Why a change of a team was refused, as the transaction of the change
 * found it; the service throws its error after the transaction.
 */
export type TeamRefusal =
  | { readonly kind: "not_found" }
  | { readonly kind: "external_id_taken" }
  | { readonly kind: "unknown_parent" }
  | { readonly kind: "team_cycle" }
  | { readonly kind: "team_has_subteams" }
  | { readonly kind: "managed_externally"; readonly field: string };
