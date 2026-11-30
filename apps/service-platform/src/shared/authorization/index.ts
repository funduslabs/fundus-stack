/**
 * @file Authorisation of requests through SpiceDB (ADR G-0011 §7): checks
 * of tenant-wide rights and of permissions on resources, lookups for
 * lists, and the `404` of a missing or denied resource.
 */
export { assertTenantPermission } from "./assertTenantPermission.ts";
export { hasResourcePermission } from "./hasResourcePermission.ts";
export { hasTenantPermission } from "./hasTenantPermission.ts";
export { heldTenantPermissions } from "./heldTenantPermissions.ts";
export type { PlatformPermissionDefinition } from "./interfaces/PlatformPermissionDefinition.ts";
export type { PlatformPermissionId } from "./interfaces/PlatformPermissionId.ts";
export type { PermittedResourcesInput } from "./interfaces/PermittedResourcesInput.ts";
export type { ResourcePermissionInput } from "./interfaces/ResourcePermissionInput.ts";
export type { TenantPermission } from "./interfaces/TenantPermission.ts";
export type { TenantPermissionInput } from "./interfaces/TenantPermissionInput.ts";
export type { TenantPermissionsInput } from "./interfaces/TenantPermissionsInput.ts";
export { lookupPermittedIds } from "./lookupPermittedIds.ts";
export { notFoundError } from "./notFoundError.ts";
export { permissionNotHeldError } from "./permissionNotHeldError.ts";
export { platformPermissions } from "./platformPermissions.ts";
export { spiceDbPermissionOf } from "./spiceDbPermissionOf.ts";
export { subjectOf } from "./subjectOf.ts";
export { authorizationConsistency } from "./authorizationConsistency.ts";
