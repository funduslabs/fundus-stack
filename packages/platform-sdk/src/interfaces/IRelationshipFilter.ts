/** Which relationships a read or delete matches; every given field must match. */
export interface IRelationshipFilter {
  /** The resource type, e.g. `mcp_gateway/server`. */
  readonly resourceType?: string;
  /** The resource id. */
  readonly resourceId?: string;
  /** The relation, e.g. `owner`. */
  readonly relation?: string;
  /** `<type>:<id>` or `<type>:<id>#<relation>`. */
  readonly subject?: string;
}
