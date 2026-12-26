import type { IObjectReference, ISubjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * The permission checks of the authorisation API, resolved to SpiceDB objects.
 */
export interface IBulkChecksOfArgs {
  /** The permission of each check. */
  readonly permissions: readonly string[];
  /** The SpiceDB resource of each check. */
  readonly resources: readonly IObjectReference[];
  /** The SpiceDB subject of each check, `undefined` for a caller without a subject. */
  readonly subjects: readonly (ISubjectReference | undefined)[];
  /** Whether the subject of each check belongs to the tenant. */
  readonly inTenant: readonly boolean[];
}
