/**
 * @file Public API of `@fundusstack/server-sdk/spicedb`: a `fetch` client for SpiceDB's
 * HTTP API: permission checks, lookups, relationship
 * reads, writes and deletes, and the schema; the composition of the
 * platform's schema with the products' fragments and the check of a
 * fragment. A service's relationship
 * writes of a state change go through its outbox, not straight through
 * this client.
 */
export { checkBulkPermissions } from "./modules/spicedb/repositories/checkBulkPermissions.ts";
export { checkPermission } from "./modules/spicedb/repositories/checkPermission.ts";
export { composeSchema } from "./modules/spicedb/services/composeSchema.ts";
export { deleteRelationships } from "./modules/spicedb/repositories/deleteRelationships.ts";
export type { ICheckBulkPermissionsArgs } from "./modules/spicedb/interfaces/ICheckBulkPermissionsArgs.ts";
export type { ICheckBulkPermissionsResult } from "./modules/spicedb/interfaces/ICheckBulkPermissionsResult.ts";
export type { ICheckPermissionArgs } from "./modules/spicedb/interfaces/ICheckPermissionArgs.ts";
export type { ICheckPermissionResult } from "./modules/spicedb/interfaces/ICheckPermissionResult.ts";
export type { IConsistency } from "./modules/spicedb/interfaces/IConsistency.ts";
export type { ILookupResourcesArgs } from "./modules/spicedb/interfaces/ILookupResourcesArgs.ts";
export type { ILookupSubjectsArgs } from "./modules/spicedb/interfaces/ILookupSubjectsArgs.ts";
export type { IObjectReference } from "./modules/spicedb/interfaces/IObjectReference.ts";
export type { IPermissionCheck } from "./modules/spicedb/interfaces/IPermissionCheck.ts";
export type { IRelationship } from "./modules/spicedb/interfaces/IRelationship.ts";
export type { IRelationshipFilter } from "./modules/spicedb/interfaces/IRelationshipFilter.ts";
export type { IRelationshipUpdate } from "./modules/spicedb/interfaces/IRelationshipUpdate.ts";
export type { ISpiceDbConnection } from "./modules/spicedb/interfaces/ISpiceDbConnection.ts";
export type { ISpiceDbContext } from "./modules/spicedb/interfaces/ISpiceDbContext.ts";
export type { IRelationshipDeletion } from "./modules/spicedb/interfaces/IRelationshipDeletion.ts";
export type { IRelationshipWrite } from "./modules/spicedb/interfaces/IRelationshipWrite.ts";
export type { ISubjectReference } from "./modules/spicedb/interfaces/ISubjectReference.ts";
export type { IReadRelationshipsArgs } from "./modules/spicedb/interfaces/IReadRelationshipsArgs.ts";
export type { IReadRelationshipsFilter } from "./modules/spicedb/interfaces/IReadRelationshipsFilter.ts";
export type { ISchemaFragment } from "./modules/spicedb/interfaces/ISchemaFragment.ts";
export type { IComposeSchemaArgs } from "./modules/spicedb/interfaces/IComposeSchemaArgs.ts";
export type { ISchemaPermission } from "./modules/spicedb/interfaces/ISchemaPermission.ts";
export type { ISpiceDbError } from "./modules/spicedb/interfaces/ISpiceDbError.ts";
export { isSpiceDbInvalidArgument } from "./modules/spicedb/services/isSpiceDbInvalidArgument.ts";
export { lookupResources } from "./modules/spicedb/repositories/lookupResources.ts";
export { lookupSubjects } from "./modules/spicedb/repositories/lookupSubjects.ts";
export { readRelationships } from "./modules/spicedb/repositories/readRelationships.ts";
export { readSchema } from "./modules/spicedb/repositories/readSchema.ts";
export { schemaFragmentProblemOf } from "./modules/spicedb/services/schemaFragmentProblemOf.ts";
export { spiceDbPermissionNameOf } from "./modules/spicedb/services/spiceDbPermissionNameOf.ts";
export { writeRelationships } from "./modules/spicedb/repositories/writeRelationships.ts";
export { writeSchema } from "./modules/spicedb/repositories/writeSchema.ts";
