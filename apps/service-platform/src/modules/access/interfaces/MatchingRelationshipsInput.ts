import type { ReadRelationshipsInput } from "@fundusstack/authz";

/**
 * A relationship read of the authorisation API, optionally limited to the
 * definitions of some product namespaces.
 */
export interface MatchingRelationshipsInput extends ReadRelationshipsInput {
  /** Only definitions `<namespace>/…` of these, for a caller that may not read every namespace. */
  readonly namespaces?: readonly string[];
}
