import type { ReadRelationshipsInput } from "../../../shared/clients/spicedb/index.ts";

/**
 * A relationship read of the authorisation API, optionally limited to the
 * definitions of one product namespace.
 */
export interface MatchingRelationshipsInput extends ReadRelationshipsInput {
  /** Only definitions `<namespace>/…`, for a product principal. */
  readonly namespace?: string;
}
