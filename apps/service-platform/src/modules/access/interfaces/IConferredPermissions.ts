/**
 * What a change of access confers or touches, which the caller must hold
 * itself, so that nobody can give more than they have.
 */
export interface IConferredPermissions {
  /** Permission ids. */
  readonly permissionIds: readonly string[];
  /** Whether the built-in `owner` role is involved, which only owners give or take. */
  readonly isOwner: boolean;
}
