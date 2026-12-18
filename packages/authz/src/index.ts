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
export type { CheckBulkPermissionsInput } from "./interfaces/CheckBulkPermissionsInput.ts";
export type { CheckBulkPermissionsResult } from "./interfaces/CheckBulkPermissionsResult.ts";
export type { CheckPermissionInput } from "./interfaces/CheckPermissionInput.ts";
export type { CheckPermissionResult } from "./interfaces/CheckPermissionResult.ts";
export type { Consistency } from "./interfaces/Consistency.ts";
export type { LookupResourcesInput } from "./interfaces/LookupResourcesInput.ts";
export type { LookupSubjectsInput } from "./interfaces/LookupSubjectsInput.ts";
export type { ObjectReference } from "./interfaces/ObjectReference.ts";
export type { PermissionCheck } from "./interfaces/PermissionCheck.ts";
export type { Relationship } from "./interfaces/Relationship.ts";
export type { RelationshipFilter } from "./interfaces/RelationshipFilter.ts";
export type { RelationshipUpdate } from "./interfaces/RelationshipUpdate.ts";
export type { SpiceDbConnection } from "./interfaces/SpiceDbConnection.ts";
export type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
export type { DeleteRelationshipsInput } from "./interfaces/DeleteRelationshipsInput.ts";
export type { WriteRelationshipsInput } from "./interfaces/WriteRelationshipsInput.ts";
export type { SubjectReference } from "./interfaces/SubjectReference.ts";
export type { ReadRelationshipsInput } from "./interfaces/ReadRelationshipsInput.ts";
export type { ReadRelationshipsFilter } from "./interfaces/ReadRelationshipsFilter.ts";
export type { SchemaFragment } from "./interfaces/SchemaFragment.ts";
export type { SchemaInput } from "./interfaces/SchemaInput.ts";
export type { SchemaPermission } from "./interfaces/SchemaPermission.ts";
export type { SpiceDbError } from "./interfaces/SpiceDbError.ts";
export type { StoredRelationship } from "./interfaces/StoredRelationship.ts";
export { isSpiceDbInvalidArgument } from "./services/isSpiceDbInvalidArgument.ts";
export { lookupResources } from "./repositories/lookupResources.ts";
export { lookupSubjects } from "./repositories/lookupSubjects.ts";
export { readRelationships } from "./repositories/readRelationships.ts";
export { readSchema } from "./repositories/readSchema.ts";
export { schemaFragmentProblemOf } from "./services/schemaFragmentProblemOf.ts";
export { spiceDbPermissionNameOf } from "./services/spiceDbPermissionNameOf.ts";
export { writeRelationships } from "./repositories/writeRelationships.ts";
export { writeSchema } from "./repositories/writeSchema.ts";
