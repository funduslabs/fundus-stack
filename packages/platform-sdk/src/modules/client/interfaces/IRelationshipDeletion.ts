import type { IRelationshipFilter } from "./IRelationshipFilter.ts";

/** Input of `authz.deleteRelationships`; the resource type is required so a call never empties a namespace. */
export interface IRelationshipDeletion extends IRelationshipFilter {
  /** The resource type, e.g. `mcp_gateway/server`. */
  readonly resourceType: string;
}
