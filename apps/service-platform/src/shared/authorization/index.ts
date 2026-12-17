/**
 * @file Authorisation of requests through SpiceDB (ADR G-0011 §7): checks
 * of tenant-wide rights and of permissions on resources, lookups for
 * lists, the `403` of a failed check, the `404` of a missing resource, and the permission
 * catalogue the SpiceDB schema (`composeSchema` of `@fundusstack/authz`)
 * is composed from.
 */
export { assertOperatorPermission } from "./assertOperatorPermission.ts";
export { assertTenantPermission } from "./assertTenantPermission.ts";
export { hasOperatorPermission } from "./hasOperatorPermission.ts";
export { installationObject } from "./installationObject.ts";
export { catalogPermissions } from "./catalogPermissions.ts";
export { customerPermissionObjectOf } from "./customerPermissionObjectOf.ts";
export { findCatalogPermission } from "./findCatalogPermission.ts";
export { holdsPermission } from "./holdsPermission.ts";
export type { PermissionDefinition } from "./interfaces/PermissionDefinition.ts";
export type { PermissionIdInput } from "./interfaces/PermissionIdInput.ts";
export { hasResourcePermission } from "./hasResourcePermission.ts";
export { hasTenantPermission } from "./hasTenantPermission.ts";
export { heldPermissionIds } from "./heldPermissionIds.ts";
export { heldTenantPermissions } from "./heldTenantPermissions.ts";
export type { PermissionIdsInput } from "./interfaces/PermissionIdsInput.ts";
export type { PlatformPermissionDefinition } from "./interfaces/PlatformPermissionDefinition.ts";
export type { PlatformPermissionId } from "./interfaces/PlatformPermissionId.ts";
export type { PermittedResourcesInput } from "./interfaces/PermittedResourcesInput.ts";
export type { ResourcePermissionInput } from "./interfaces/ResourcePermissionInput.ts";
export type { TenantPermission } from "./interfaces/TenantPermission.ts";
export type { TenantPermissionInput } from "./interfaces/TenantPermissionInput.ts";
export type { TenantPermissionsInput } from "./interfaces/TenantPermissionsInput.ts";
export { lookupPermittedIds } from "./lookupPermittedIds.ts";
export { notFoundError } from "./notFoundError.ts";
export { permissionMissingError } from "./permissionMissingError.ts";
export { permissionNotHeldError } from "./permissionNotHeldError.ts";
export { peopleOnlyPermissionIds } from "./peopleOnlyPermissionIds.ts";
export { platformPermissions } from "./platformPermissions.ts";
export { spiceDbPermissionOf } from "./spiceDbPermissionOf.ts";
export { subjectOf } from "./subjectOf.ts";
export { tenantPermissionCheckOf } from "./tenantPermissionCheckOf.ts";
export type { TenantPermissionCheckInput } from "./interfaces/TenantPermissionCheckInput.ts";
export { authorizationConsistency } from "./authorizationConsistency.ts";
