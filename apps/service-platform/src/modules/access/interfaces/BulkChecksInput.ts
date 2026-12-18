import type { ObjectReference, SubjectReference } from "@fundusstack/authz";

/**
 * The permission checks of the authorisation API, resolved to SpiceDB objects.
 */
export interface BulkChecksInput {
  /** The permission of each check. */
  readonly permissions: readonly string[];
  /** The SpiceDB resource of each check. */
  readonly resources: readonly ObjectReference[];
  /** The SpiceDB subject of each check, `undefined` for a caller without a subject. */
  readonly subjects: readonly (SubjectReference | undefined)[];
  /** Whether the subject of each check belongs to the tenant. */
  readonly inTenant: readonly boolean[];
}
