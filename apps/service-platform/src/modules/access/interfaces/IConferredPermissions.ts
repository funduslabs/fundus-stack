/**
 * What a change of access confers or touches, which the caller must hold
 * itself (ADR G-0012 §6.6).
 */
export interface IConferredPermissions {
  /** Permission ids. */
  readonly permissionIds: readonly string[];
  /** Whether the built-in `owner` role is involved, which only owners give or take. */
  readonly isOwner: boolean;
}
