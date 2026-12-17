import type { User } from "../../../interfaces/User.ts";

/**
 * The result of a user change inside its transaction: the user as stored
 * and whether its status changed, or why the change was refused.
 */
export type UserUpdate =
  | { readonly kind: "updated"; readonly user: User; readonly statusChanged: boolean }
  | { readonly kind: "not_found" }
  | { readonly kind: "external_id_taken" }
  | { readonly kind: "last_owner" }
  | { readonly kind: "managed_externally"; readonly field: string };
