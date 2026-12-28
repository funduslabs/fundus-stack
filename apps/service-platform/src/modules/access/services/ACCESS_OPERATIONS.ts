import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import { assertInheritedAccessHeld } from "./assertInheritedAccessHeld.ts";
import { assertTeamAccessHeld } from "./assertTeamAccessHeld.ts";
import { checkInvitationRoles } from "./checkInvitationRoles.ts";
import { countTeamAccess } from "./countTeamAccess.ts";
import { createBuiltInRoles } from "./createBuiltInRoles.ts";
import { deleteCustomerServiceAccess } from "./deleteCustomerServiceAccess.ts";
import { deleteProductAccess } from "./deleteProductAccess.ts";
import { deleteProductPermissionRows } from "../repositories/deleteProductPermissionRows.ts";
import { deleteTenantRelationships } from "./deleteTenantRelationships.ts";
import { dropNonPersonAssignments } from "./dropNonPersonAssignments.ts";
import { endAdministration } from "./endAdministration.ts";
import { giveAssignments } from "./giveAssignments.ts";
import { changeCustomerServicePermissions } from "./changeCustomerServicePermissions.ts";
import { giveInvitedRoles } from "./giveInvitedRoles.ts";
import { removeSubjectAssignments } from "./removeSubjectAssignments.ts";
import { listPrincipalAccess } from "./listPrincipalAccess.ts";
import { restoreOwnership } from "./restoreOwnership.ts";
import { restoreRolePermissions } from "./restoreRolePermissions.ts";
import { transferOwnership } from "./transferOwnership.ts";
import { takeAssignments } from "./takeAssignments.ts";

/**
 * The writes of access that directory, registry and tenancy run, for the routes, commands and plugins to pass on.
 */
export const ACCESS_OPERATIONS: IAccessOperations = {
  giveAssignments,
  takeAssignments,
  transferOwnership,
  restoreOwnership,
  endAdministration,
  removeSubjectAssignments,
  checkInvitationRoles,
  giveInvitedRoles,
  assertTeamAccessHeld,
  assertInheritedAccessHeld,
  countTeamAccess,
  listPrincipalAccess,
  createBuiltInRoles,
  deleteTenantRelationships,
  deleteProductAccess,
  deleteProductPermissionRows,
  deleteCustomerServiceAccess,
  changeCustomerServicePermissions,
  dropNonPersonAssignments,
  restoreRolePermissions,
} as const;
