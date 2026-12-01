import type { Relationship } from "./Relationship.ts";

/**
 * One change of a relationship write: `touch` creates or keeps it, `create`
 * fails when it exists, `delete` removes it.
 */
export interface RelationshipUpdate {
  /** What happens to the relationship. */
  readonly operation: "touch" | "create" | "delete";
  /** The relationship. */
  readonly relationship: Relationship;
}
