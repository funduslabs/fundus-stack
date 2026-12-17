import type { Assignment } from "../../../interfaces/Assignment.ts";

/**
 * An assignment to turn into its SpiceDB relationship.
 */
export interface AssignmentRelationshipInput {
  /** The assignment. */
  readonly assignment: Assignment;
  /** Id of the tenant's built-in `owner` role, which is the relation `tenant#owner`. */
  readonly ownerRoleId: string;
}
