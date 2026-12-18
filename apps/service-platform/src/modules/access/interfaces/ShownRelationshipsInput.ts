import type { MatchingRelationshipsInput } from "./MatchingRelationshipsInput.ts";

/**
 * A relationship read of the authorisation API in one tenant.
 */
export interface ShownRelationshipsInput extends MatchingRelationshipsInput {
  /** The tenant, whose customer services' resources are read below their prefix. */
  readonly tenantId: string;
}
