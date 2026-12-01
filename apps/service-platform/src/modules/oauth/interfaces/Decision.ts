import type { DecidedAuthorization } from "./DecidedAuthorization.ts";

/**
 * What the transaction of a decision came to.
 */
export type Decision =
  | { readonly kind: "not_found" }
  | { readonly kind: "conflict" }
  | ({ readonly kind: "done" } & DecidedAuthorization);
