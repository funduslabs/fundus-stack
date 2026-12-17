import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import { assertTeamAccessHeld } from "./assertTeamAccessHeld.ts";
import { checkInvitationRoles } from "./checkInvitationRoles.ts";
import { giveAssignments } from "./giveAssignments.ts";
import { giveInvitedRoles } from "./giveInvitedRoles.ts";
import { removeSubjectAssignments } from "./removeSubjectAssignments.ts";
import { takeAssignments } from "./takeAssignments.ts";

/**
 * The writes of access that directory runs, for the routes to pass on.
 */
export const accessOperations: AccessOperations = {
  giveAssignments,
  takeAssignments,
  removeSubjectAssignments,
  checkInvitationRoles,
  giveInvitedRoles,
  assertTeamAccessHeld,
};
