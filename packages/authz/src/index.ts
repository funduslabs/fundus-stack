/**
 * @file Public API of `@fundusstack/authz`: a `fetch` client for SpiceDB's
 * HTTP API (ADR G-0013 §5): permission checks, lookups, relationship
 * reads, writes and deletes, and the schema; the composition of the
 * platform's schema with the products' fragments and the check of a
 * fragment (ADR G-0011 §7.2, §7.4.6). A service's relationship
 * writes of a state change go through its outbox, not straight through
 * this client.
 */
export { checkBulkPermissions } from "./repositories/checkBulkPermissions.ts";
export { checkPermission } from "./repositories/checkPermission.ts";
export { composeSchema } from "./services/composeSchema.ts";
export { deleteRelationships } from "./repositories/deleteRelationships.ts";
export type { ICheckBulkPermissionsArgs } from "./interfaces/ICheckBulkPermissionsArgs.ts";
export type { ICheckBulkPermissionsResult } from "./interfaces/ICheckBulkPermissionsResult.ts";
export type { ICheckPermissionArgs } from "./interfaces/ICheckPermissionArgs.ts";
export type { ICheckPermissionResult } from "./interfaces/ICheckPermissionResult.ts";
export type { IConsistency } from "./interfaces/IConsistency.ts";
export type { ILookupResourcesArgs } from "./interfaces/ILookupResourcesArgs.ts";
export type { ILookupSubjectsArgs } from "./interfaces/ILookupSubjectsArgs.ts";
export type { IObjectReference } from "./interfaces/IObjectReference.ts";
export type { IPermissionCheck } from "./interfaces/IPermissionCheck.ts";
export type { IRelationship } from "./interfaces/IRelationship.ts";
export type { IRelationshipFilter } from "./interfaces/IRelationshipFilter.ts";
export type { IRelationshipUpdate } from "./interfaces/IRelationshipUpdate.ts";
export type { ISpiceDbConnection } from "./interfaces/ISpiceDbConnection.ts";
export type { ISpiceDbContext } from "./interfaces/ISpiceDbContext.ts";
export type { IRelationshipDeletion } from "./interfaces/IRelationshipDeletion.ts";
export type { IRelationshipWrite } from "./interfaces/IRelationshipWrite.ts";
export type { ISubjectReference } from "./interfaces/ISubjectReference.ts";
export type { IReadRelationshipsArgs } from "./interfaces/IReadRelationshipsArgs.ts";
export type { IReadRelationshipsFilter } from "./interfaces/IReadRelationshipsFilter.ts";
export type { ISchemaFragment } from "./interfaces/ISchemaFragment.ts";
export type { IComposeSchemaArgs } from "./interfaces/IComposeSchemaArgs.ts";
export type { ISchemaPermission } from "./interfaces/ISchemaPermission.ts";
export type { ISpiceDbError } from "./interfaces/ISpiceDbError.ts";
export { isSpiceDbInvalidArgument } from "./services/isSpiceDbInvalidArgument.ts";
export { lookupResources } from "./repositories/lookupResources.ts";
export { lookupSubjects } from "./repositories/lookupSubjects.ts";
export { readRelationships } from "./repositories/readRelationships.ts";
export { readSchema } from "./repositories/readSchema.ts";
export { schemaFragmentProblemOf } from "./services/schemaFragmentProblemOf.ts";
export { spiceDbPermissionNameOf } from "./services/spiceDbPermissionNameOf.ts";
export { writeRelationships } from "./repositories/writeRelationships.ts";
export { writeSchema } from "./repositories/writeSchema.ts";
