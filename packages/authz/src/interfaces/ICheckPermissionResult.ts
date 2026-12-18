/**
 * Answer of one permission check.
 */
export interface ICheckPermissionResult {
  /** Whether the subject has the permission. Conditional answers (caveats) count as not allowed. */
  readonly isAllowed: boolean;
  /** ZedToken of the revision the answer was computed at. */
  readonly checkedAt: string;
}
