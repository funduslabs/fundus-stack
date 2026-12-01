import type { RelationshipFilter } from "./RelationshipFilter.ts";

/** Input of `authz.deleteRelationships`; the resource type is required so a call never empties a namespace. */
export interface DeleteRelationshipsInput extends RelationshipFilter {
  /** The resource type, e.g. `mcp_gateway/server`. */
  readonly resourceType: string;
}
