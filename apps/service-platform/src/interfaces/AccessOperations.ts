import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import type { ChangeAssignmentsInput } from "./ChangeAssignmentsInput.ts";
import type { InvitationRolesInput } from "./InvitationRolesInput.ts";
import type { InvitedRolesInput } from "./InvitedRolesInput.ts";
import type { SubjectInTransactionInput } from "./SubjectInTransactionInput.ts";
import type { TakenAssignments } from "./TakenAssignments.ts";
import type { TeamAccessInput } from "./TeamAccessInput.ts";

/**
 * The writes of access that directory runs inside its own transactions.
 * access implements them (`accessOperations`); the routes pass them to
 * directory, which imports no other module (07 Code style § 7.8 (4)).
 */
export interface AccessOperations {
  /** Gives roles or permissions to a user, team or service account. */
  readonly giveAssignments: (context: RequestContext, input: ChangeAssignmentsInput) => Promise<void>;
  /** Takes roles or permissions from a user, team or service account. */
  readonly takeAssignments: (
    context: RequestContext,
    input: ChangeAssignmentsInput,
  ) => Promise<TakenAssignments>;
  /** Removes every assignment of a user, team or service account that is deleted. */
  readonly removeSubjectAssignments: (
    context: RequestContext,
    input: SubjectInTransactionInput,
  ) => Promise<void>;
  /** Checks the roles of a new invitation and returns their ids. */
  readonly checkInvitationRoles: (context: RequestContext, input: InvitationRolesInput) => Promise<string[]>;
  /** Gives the roles of an accepted invitation to the new user. */
  readonly giveInvitedRoles: (context: RequestContext, input: InvitedRolesInput) => Promise<void>;
  /** Refuses new members of a team that confers access the caller does not hold. */
  readonly assertTeamAccessHeld: (context: RequestContext, input: TeamAccessInput) => Promise<void>;
}
