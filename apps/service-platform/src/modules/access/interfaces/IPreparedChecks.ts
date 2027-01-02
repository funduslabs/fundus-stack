import type { IPermissionCheck } from "@fundusstack/server-sdk/spicedb";

/**
 * The checks of a request, prepared for SpiceDB; every list but `checks` has one entry per check of the request.
 */
export interface IPreparedChecks {
  /** The questions to SpiceDB, one per asked check in order. */
  readonly checks: readonly IPermissionCheck[];
  /** Whether SpiceDB is asked about the check; a check it is not asked about is denied. */
  readonly isAsked: readonly boolean[];
  /** Whether the resource of the check may be named to the tenant. */
  readonly isNamed: readonly boolean[];
  /** The type of the resource of the check. */
  readonly types: readonly string[];
}
