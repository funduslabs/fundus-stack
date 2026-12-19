import type { IAssignment } from "../../../interfaces/IAssignment.ts";

/**
 * An assignment to turn into its SpiceDB relationship.
 */
export interface IToAssignmentRelationshipArgs {
  /** The assignment. */
  readonly assignment: IAssignment;
  /** Id of the tenant's built-in `owner` role, which is the relation `tenant#owner`. */
  readonly ownerRoleId: string;
}
