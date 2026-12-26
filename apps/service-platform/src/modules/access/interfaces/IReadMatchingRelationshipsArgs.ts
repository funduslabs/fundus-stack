import type { IReadRelationshipsArgs } from "@fundusstack/server-sdk/spicedb";

/**
 * A relationship read of the authorisation API, optionally limited to the
 * definitions of some product namespaces.
 */
export interface IReadMatchingRelationshipsArgs extends IReadRelationshipsArgs {
  /** Only definitions `<namespace>/…` of these, for a caller that may not read every namespace. */
  readonly namespaces?: readonly string[];
}
