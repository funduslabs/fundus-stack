/**
 * @file Public API of the access module (roles, permissions, their
 * assignments, the authorisation API): the only file other modules import
 * from. Subjects (users, teams) belong to the directory, which calls the
 * assignment services inside its own transactions.
 */
export { createRoleHandler } from "./handlers/createRoleHandler.ts";
export { deleteRelationshipsHandler } from "./handlers/deleteRelationshipsHandler.ts";
export { deleteRoleHandler } from "./handlers/deleteRoleHandler.ts";
export { evaluateHandler } from "./handlers/evaluateHandler.ts";
export { getPermissionHandler } from "./handlers/getPermissionHandler.ts";
export { getRoleHandler } from "./handlers/getRoleHandler.ts";
export { listAuthorizedResourcesHandler } from "./handlers/listAuthorizedResourcesHandler.ts";
export { listPermissionAssigneesHandler } from "./handlers/listPermissionAssigneesHandler.ts";
export { listPermissionsHandler } from "./handlers/listPermissionsHandler.ts";
export { listRelationshipsHandler } from "./handlers/listRelationshipsHandler.ts";
export { listRoleAssigneesHandler } from "./handlers/listRoleAssigneesHandler.ts";
export { listRolesHandler } from "./handlers/listRolesHandler.ts";
export { updateRelationshipsHandler } from "./handlers/updateRelationshipsHandler.ts";
export { updateRoleHandler } from "./handlers/updateRoleHandler.ts";
export type { Assignment } from "./interfaces/Assignment.ts";
export type { AssignmentKind } from "./interfaces/AssignmentKind.ts";
export type { LinkageEntry } from "./interfaces/LinkageEntry.ts";
export { toAssignedIdentifier } from "./mappers/toAssignedIdentifier.ts";
export { toIncludedPermissions } from "./mappers/toIncludedPermissions.ts";
export { toRoleResource } from "./mappers/toRoleResource.ts";
export { findRoleRows } from "./repositories/findRoleRows.ts";
export { findUserIdsWithRoles } from "./repositories/findUserIdsWithRoles.ts";
export { checkInvitationRoles } from "./services/checkInvitationRoles.ts";
export { createBuiltInRoles } from "./services/createBuiltInRoles.ts";
export { effectivePermissionIdsOf } from "./services/effectivePermissionIdsOf.ts";
export { giveAssignments } from "./services/giveAssignments.ts";
export { giveInvitedRoles } from "./services/giveInvitedRoles.ts";
export { listOwnerAssignments } from "./services/listOwnerAssignments.ts";
export { listSubjectAssignments } from "./services/listSubjectAssignments.ts";
export { loadRoles } from "./services/loadRoles.ts";
export { ownerRoleIdOf } from "./services/ownerRoleIdOf.ts";
export { removeSubjectAssignments } from "./services/removeSubjectAssignments.ts";
export { takeAssignments } from "./services/takeAssignments.ts";
