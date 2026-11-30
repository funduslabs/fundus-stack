/**
 * @file The SpiceDB client: our own `fetch` client for SpiceDB's HTTP API
 * (ADR G-0013 §5). Relationship writes and deletes of a state change go
 * through the outbox (`shared/outbox`), not through this client.
 */
export { composeSchema } from "./composeSchema.ts";
export type { SchemaFragment } from "./interfaces/SchemaFragment.ts";
export type { SchemaInput } from "./interfaces/SchemaInput.ts";
export { checkBulkPermissions } from "./checkBulkPermissions.ts";
export { checkPermission } from "./checkPermission.ts";
export { deleteRelationships } from "./deleteRelationships.ts";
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
export type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
export type { SubjectReference } from "./interfaces/SubjectReference.ts";
export type { ReadRelationshipsInput } from "./interfaces/ReadRelationshipsInput.ts";
export type { ReadRelationshipsFilter } from "./interfaces/ReadRelationshipsFilter.ts";
export type { SpiceDbError } from "./interfaces/SpiceDbError.ts";
export type { StoredRelationship } from "./interfaces/StoredRelationship.ts";
export { isSpiceDbInvalidArgument } from "./isSpiceDbInvalidArgument.ts";
export { lookupResources } from "./lookupResources.ts";
export { lookupSubjects } from "./lookupSubjects.ts";
export { readRelationships } from "./readRelationships.ts";
export { readSchema } from "./readSchema.ts";
export { writeRelationships } from "./writeRelationships.ts";
export { writeSchema } from "./writeSchema.ts";
