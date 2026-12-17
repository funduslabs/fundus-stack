import type { User } from "../../../interfaces/User.ts";

/**
 * Outcome of the transaction of a user creation: the user, or why it was
 * refused (thrown after the transaction).
 */
export type UserCreation =
  | { readonly kind: "created"; readonly user: User }
  | { readonly kind: "already_member" }
  | { readonly kind: "external_id_taken" }
  | { readonly kind: "unknown_team"; readonly index: number };
