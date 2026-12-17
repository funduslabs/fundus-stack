import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import { assertTeamAccessHeld } from "./assertTeamAccessHeld.ts";
import { checkInvitationRoles } from "./checkInvitationRoles.ts";
import { createBuiltInRoles } from "./createBuiltInRoles.ts";
import { deleteProductAccess } from "./deleteProductAccess.ts";
import { deleteTenantRelationships } from "./deleteTenantRelationships.ts";
import { giveAssignments } from "./giveAssignments.ts";
import { giveInvitedRoles } from "./giveInvitedRoles.ts";
import { removeSubjectAssignments } from "./removeSubjectAssignments.ts";
import { takeAssignments } from "./takeAssignments.ts";

/**
 * The writes of access that directory and tenancy run, for the routes, commands and plugins to pass on.
 */
export const accessOperations: AccessOperations = {
  giveAssignments,
  takeAssignments,
  removeSubjectAssignments,
  checkInvitationRoles,
  giveInvitedRoles,
  assertTeamAccessHeld,
  createBuiltInRoles,
  deleteTenantRelationships,
  deleteProductAccess,
};
